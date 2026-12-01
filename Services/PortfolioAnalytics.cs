using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.RateLimiting;

namespace ZackV2.Services;

public record VisitInput(string? Session, string? Kind, string? Target, string? Referrer, string? Source, string? Timezone, string? Device);
public record VisitEvent(DateTimeOffset Time, string Visit, string Kind, string Target, string Referrer, string Source, string Timezone, string Device);
public record AdminLogin(string? Username, string? Password);

public sealed class PortfolioAnalytics
{
    private readonly string directory;
    private readonly byte[] key;
    private readonly SemaphoreSlim gate = new(1, 1);
    private readonly ILogger<PortfolioAnalytics> logger;
    public PortfolioAnalytics(IConfiguration configuration, IWebHostEnvironment environment, ILogger<PortfolioAnalytics> logger)
    {
        this.logger = logger;
        directory = DataDirectory(configuration, environment);
        Directory.CreateDirectory(directory);
        var keyPath = Path.Combine(directory, "visitor-key");
        if (!File.Exists(keyPath)) File.WriteAllBytes(keyPath, RandomNumberGenerator.GetBytes(32));
        key = File.ReadAllBytes(keyPath);
    }
    public static string DataDirectory(IConfiguration configuration, IWebHostEnvironment environment) =>
        configuration["Analytics:DataPath"] ?? (Environment.GetEnvironmentVariable("WEBSITE_SITE_NAME") is not null
            ? "/home/data/portfolio-analytics" : Path.Combine(environment.ContentRootPath, ".local-data", "analytics"));
    public async Task Record(VisitInput input)
    {
        if (!Guid.TryParse(input.Session, out _) || input.Kind is not ("page" or "section" or "detail" or "link")) return;
        var now = DateTimeOffset.UtcNow;
        var visit = Convert.ToHexString(HMACSHA256.HashData(key, Encoding.UTF8.GetBytes(now.ToString("yyyy-MM-dd") + input.Session)))[..16];
        string Clean(string? value, int max = 100) => new((value ?? "").Where(c => char.IsAsciiLetterOrDigit(c) || " /._:+-#@".Contains(c)).Take(max).ToArray());
        var referrer = Uri.TryCreate(input.Referrer, UriKind.Absolute, out var uri) && uri.Scheme is "https" or "http" ? uri.Host : "Direct / unknown";
        var item = new VisitEvent(now, visit, input.Kind, Clean(input.Target), referrer, Clean(input.Source, 60), Clean(input.Timezone, 60), input.Device is "Mobile" or "Tablet" ? input.Device : "Desktop");
        await gate.WaitAsync();
        try
        {
            var path = Path.Combine(directory, now.ToString("yyyy-MM-dd") + ".jsonl");
            // Bound disk consumption even when collection is deliberately spammed.
            if (!File.Exists(path) || new FileInfo(path).Length < 1_000_000)
                await File.AppendAllTextAsync(path, JsonSerializer.Serialize(item) + "\n");
            foreach (var old in Directory.EnumerateFiles(directory, "*.jsonl"))
                if (DateOnly.TryParseExact(Path.GetFileNameWithoutExtension(old), "yyyy-MM-dd", out var date) && date < DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-90))) File.Delete(old);
        }
        catch (IOException ex) { logger.LogWarning(ex, "Analytics write failed"); }
        finally { gate.Release(); }
    }
    public async Task<object> Summary(int days)
    {
        days = days is 7 or 30 or 90 ? days : 30;
        var since = DateTimeOffset.UtcNow.Date.AddDays(1 - days);
        var events = new List<VisitEvent>();
        await gate.WaitAsync();
        try
        {
            foreach (var path in Directory.EnumerateFiles(directory, "*.jsonl").OrderDescending())
            {
                if (!DateOnly.TryParseExact(Path.GetFileNameWithoutExtension(path), "yyyy-MM-dd", out var date) || date.ToDateTime(TimeOnly.MinValue) < since) continue;
                foreach (var line in await File.ReadAllLinesAsync(path))
                {
                    try { var e = JsonSerializer.Deserialize<VisitEvent>(line); if (e is not null) events.Add(e); }
                    catch (JsonException) { /* A partial final record must not break the dashboard. */ }
                }
            }
        }
        finally { gate.Release(); }
        object Groups(IEnumerable<VisitEvent> source, Func<VisitEvent, string> field) => source.GroupBy(field).Select(g => new { label = g.Key, count = g.Count() }).OrderByDescending(g => g.count).Take(20).ToArray();
        var pages = events.Where(e => e.Kind == "page").ToArray();
        var visits = pages.DistinctBy(e => e.Visit).ToArray();
        return new {
            days, generatedAt = DateTimeOffset.UtcNow, visits = visits.Length, pageViews = pages.Length,
            detailOpens = events.Count(e => e.Kind == "detail"), linkClicks = events.Count(e => e.Kind == "link"),
            daily = Enumerable.Range(0, days).Select(n => { var day = since.AddDays(n).ToString("yyyy-MM-dd"); return new { label = day, count = pages.Where(e => e.Time.ToString("yyyy-MM-dd") == day).DistinctBy(e => e.Visit).Count() }; }),
            sources = Groups(visits, e => string.IsNullOrEmpty(e.Source) ? e.Referrer : e.Source),
            sections = Groups(events.Where(e => e.Kind == "section"), e => e.Target),
            details = Groups(events.Where(e => e.Kind == "detail"), e => e.Target),
            links = Groups(events.Where(e => e.Kind == "link"), e => e.Target),
            devices = Groups(visits, e => e.Device), timezones = Groups(visits, e => e.Timezone),
            recent = events.OrderByDescending(e => e.Time).Take(40)
        };
    }
}

public static class PortfolioAnalyticsEndpoints
{
    public const string Scheme = "PortfolioAdmin";
    public static void AddPortfolioAnalytics(this WebApplicationBuilder builder)
    {
        builder.Services.AddSingleton<PortfolioAnalytics>();
        var directory = PortfolioAnalytics.DataDirectory(builder.Configuration, builder.Environment);
        Directory.CreateDirectory(Path.Combine(directory, "keys"));
        builder.Services.AddDataProtection().SetApplicationName("ZackPortfolio").PersistKeysToFileSystem(new DirectoryInfo(Path.Combine(directory, "keys")));
        builder.Services.AddAuthentication().AddCookie(Scheme, options => {
            options.Cookie.Name = "portfolio_admin";
            options.Cookie.HttpOnly = true;
            options.Cookie.SameSite = SameSiteMode.Strict;
            options.Cookie.SecurePolicy = builder.Environment.IsDevelopment() ? CookieSecurePolicy.SameAsRequest : CookieSecurePolicy.Always;
            options.ExpireTimeSpan = TimeSpan.FromHours(8);
            options.SlidingExpiration = false;
            options.Events.OnRedirectToLogin = ctx => { ctx.Response.StatusCode = 401; return Task.CompletedTask; };
            options.Events.OnRedirectToAccessDenied = ctx => { ctx.Response.StatusCode = 403; return Task.CompletedTask; };
            options.Events.OnValidatePrincipal = ctx => {
                if (ctx.Principal?.FindFirstValue("credential-version") != CredentialVersion(ctx.HttpContext.RequestServices.GetRequiredService<IConfiguration>())) ctx.RejectPrincipal();
                return Task.CompletedTask;
            };
        });
        builder.Services.AddAuthorization(options => options.AddPolicy(Scheme, policy => policy.AddAuthenticationSchemes(Scheme).RequireAuthenticatedUser()));
        builder.Services.AddRateLimiter(options => {
            options.RejectionStatusCode = 429;
            // A global login limit also prevents distributed password guessing without trusting proxy IP headers.
            options.AddFixedWindowLimiter("admin-login", o => { o.PermitLimit = 10; o.Window = TimeSpan.FromMinutes(5); o.QueueLimit = 0; });
            options.AddPolicy("analytics", context => RateLimitPartition.GetFixedWindowLimiter(context.Connection.RemoteIpAddress?.ToString() ?? "unknown", _ => new FixedWindowRateLimiterOptions { PermitLimit = 120, Window = TimeSpan.FromMinutes(1), QueueLimit = 0 }));
        });
    }
    static string CredentialVersion(IConfiguration config) => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes((config["Admin:Username"] ?? "") + "\0" + (config["Admin:Password"] ?? ""))));
    static bool Match(string? input, string configured) => CryptographicOperations.FixedTimeEquals(SHA256.HashData(Encoding.UTF8.GetBytes(input ?? "")), SHA256.HashData(Encoding.UTF8.GetBytes(configured)));
    static bool SameOrigin(HttpContext context) => Uri.TryCreate(context.Request.Headers.Origin, UriKind.Absolute, out var origin) && origin.Authority.Equals(context.Request.Host.Value, StringComparison.OrdinalIgnoreCase) && (origin.Scheme == "https" || context.RequestServices.GetRequiredService<IWebHostEnvironment>().IsDevelopment() && origin.Scheme == "http");
    public static void MapPortfolioAnalytics(this WebApplication app)
    {
        var admin = app.MapGroup("/admin");
        admin.AddEndpointFilter(async (ctx, next) => {
            var response = ctx.HttpContext.Response;
            response.Headers.CacheControl = "no-store";
            response.Headers["X-Robots-Tag"] = "noindex, nofollow";
            response.Headers["X-Content-Type-Options"] = "nosniff";
            response.Headers["Content-Security-Policy"] = "default-src 'self'; script-src 'self'; style-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'";
            return await next(ctx);
        });
        admin.MapGet("/", (IWebHostEnvironment env) => Results.File(Path.Combine(env.ContentRootPath, "Admin", "index.html"), "text/html"));
        admin.MapGet("/app.js", (IWebHostEnvironment env) => Results.File(Path.Combine(env.ContentRootPath, "Admin", "app.js"), "text/javascript"));
        admin.MapGet("/style.css", (IWebHostEnvironment env) => Results.File(Path.Combine(env.ContentRootPath, "Admin", "style.css"), "text/css"));
        admin.MapPost("/login", async (HttpContext context, IConfiguration config) => {
            if (!SameOrigin(context) || !context.Request.HasJsonContentType()) return Results.StatusCode(403);
            if (context.Request.ContentLength is null or > 4096) return Results.StatusCode(413);
            var username = config["Admin:Username"];
            var password = config["Admin:Password"];
            if (string.IsNullOrWhiteSpace(username) || password is null || password.Length < 16) return Results.Json(new { error = "Admin login has not been configured." }, statusCode: 503);
            var login = await context.Request.ReadFromJsonAsync<AdminLogin>();
            if (!(Match(login?.Username, username) & Match(login?.Password, password))) return Results.Json(new { error = "Invalid username or password." }, statusCode: 401);
            var principal = new ClaimsPrincipal(new ClaimsIdentity([new Claim(ClaimTypes.Name, username), new Claim("credential-version", CredentialVersion(config))], Scheme));
            await context.SignInAsync(Scheme, principal);
            return Results.Ok();
        }).RequireRateLimiting("admin-login");
        admin.MapPost("/logout", async (HttpContext context) => {
            if (!SameOrigin(context)) return Results.StatusCode(403);
            await context.SignOutAsync(Scheme); return Results.Ok();
        }).RequireAuthorization(Scheme);
        admin.MapGet("/api/summary", async (int? days, PortfolioAnalytics analytics) => Results.Json(await analytics.Summary(days ?? 30))).RequireAuthorization(Scheme);
        app.MapPost("/api/telemetry", async (HttpContext context, PortfolioAnalytics analytics) => {
            if (!SameOrigin(context) || !context.Request.HasJsonContentType()) return Results.StatusCode(403);
            if (context.Request.ContentLength is null or > 2048) return Results.StatusCode(413);
            if (context.Request.Headers["DNT"] == "1" || context.Request.Headers["Sec-GPC"] == "1") return Results.NoContent();
            var auth = await context.AuthenticateAsync(Scheme);
            if (auth.Succeeded) return Results.NoContent();
            var input = await context.Request.ReadFromJsonAsync<VisitInput>();
            if (input is not null) await analytics.Record(input);
            return Results.NoContent();
        }).RequireRateLimiting("analytics");
    }
}
