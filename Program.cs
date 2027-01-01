using Microsoft.AspNetCore.HttpOverrides;
using ZackV2.Components;
using ZackV2.Services;

var builder = WebApplication.CreateBuilder(args);

// Razor Components + browser (WASM-style) interactivity
builder.Services
    .AddRazorComponents()
    .AddInteractiveServerComponents();

builder.Services.AddRazorPages();
builder.Services.AddControllers();
builder.Services.AddDistributedMemoryCache();
builder.Services.AddResponseCompression(options =>
{
    options.EnableForHttps = true;
});

// register singletons
builder.Services.AddScoped<ExperienceModalService>();
builder.Services.AddScoped<TabService>();
builder.Services.AddSingleton<StaticAssetVersionService>();

builder.Services.AddSession(options =>
{
    options.Cookie.HttpOnly = true;
    options.Cookie.IsEssential = true;
    options.Cookie.SecurePolicy = CookieSecurePolicy.Always;
    options.Cookie.SameSite = SameSiteMode.Lax;
    options.IdleTimeout = TimeSpan.FromDays(14);

});

builder.Services.AddHttpContextAccessor();
builder.Services.AddHttpClient();

builder.AddPortfolioAnalytics();

var app = builder.Build();

// On the VPS, Caddy proxies from loopback. Use its X-Forwarded-For and -Proto so rate limits see visitor
// addresses and requests count as HTTPS. Only loopback proxies are trusted (the default), so this changes
// nothing on Azure.
app.UseForwardedHeaders(new ForwardedHeadersOptions
{
    ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto
});
app.UseCookiePolicy();
app.UseSession();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Error", createScopeForErrors: true);
    // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.
    app.UseHsts();
}
app.UseRouting();
app.UseRateLimiter();
app.UseResponseCompression();

// Serve the WASM framework files from wwwroot/_framework
app.MapRazorPages();
app.UseHttpsRedirection();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.UseWebSockets();
app.UseStaticFiles(new StaticFileOptions
{
    OnPrepareResponse = file =>
    {
        if (file.Context.Request.Path.StartsWithSegments("/v3/assets"))
            file.Context.Response.Headers.CacheControl = "public,max-age=31536000,immutable";
        else if (file.Context.Request.Path.StartsWithSegments("/v3/projects"))
            file.Context.Response.Headers.CacheControl = "no-cache";
    }
});
app.UseAntiforgery();

// Map your root component for prerender + browser activation
app.MapRazorComponents<App>()
    .AddInteractiveServerRenderMode();

// The React portfolio shares this App Service, without changing the Blazor root.
app.MapFallbackToFile("/v3/{*path:nonfile}", "v3/index.html");

// Host-specific endpoints take precedence over the unqualified Blazor home route.
// Keep localhost and the Azure default hostname on Blazor for backward compatibility.
string[] modernHosts = ["www.zacklacanna.dev", "zacklacanna.dev"];
app.MapMethods("/", ["GET", "HEAD"], (HttpContext context, IWebHostEnvironment environment) =>
{
    context.Response.Headers.CacheControl = "no-cache";
    return Results.File(Path.Combine(environment.WebRootPath, "v3", "index.html"), "text/html");
}).RequireHost(modernHosts);

app.MapFallbackToFile("/{*path:nonfile}", "v3/index.html")
    .RequireHost(modernHosts);

app.MapGet("/robots.txt", () => Results.Text("User-agent: *\nAllow: /\nSitemap: https://www.zacklacanna.dev/v3/sitemap.xml\n")).RequireHost(modernHosts);

app.MapResumeSite();
app.MapPortfolioAnalytics();

// Liveness plus the deployed commit. The VPS deploy writes release-sha.txt next to the app.
var revisionFile = Path.Combine(app.Environment.ContentRootPath, "release-sha.txt");
var revision = File.Exists(revisionFile) ? File.ReadAllText(revisionFile).Trim() : "dev";
app.MapMethods("/healthz", ["GET", "HEAD"], (HttpContext context) =>
{
    context.Response.Headers.CacheControl = "no-store";
    return Results.Json(new { ok = true, revision });
});

app.Run();
