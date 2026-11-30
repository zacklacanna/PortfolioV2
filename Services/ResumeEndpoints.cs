using System.Text.Json;
using System.Text.RegularExpressions;

namespace ZackV2.Services;

public static class ResumeEndpoints
{
    public static void MapResumeSite(this WebApplication app)
    {
        var root = Path.Combine(app.Environment.WebRootPath, "resumes");
        var catalog = JsonSerializer.Deserialize<ResumeCatalog>(File.ReadAllText(Path.Combine(root, "catalog.json")), new JsonSerializerOptions(JsonSerializerDefaults.Web))
            ?? throw new InvalidOperationException("Resume catalog is required. Run npm --prefix modern run stage before starting the app.");
        var versions = catalog.Versions.ToDictionary(version => version.Id);
        foreach (var id in versions.Keys)
            if (!Regex.IsMatch(id, "^[a-z0-9]+(?:-[a-z0-9]+)*$")) throw new InvalidOperationException("Invalid resume version ID.");
        if (!versions.ContainsKey(catalog.Latest)) throw new InvalidOperationException("Latest resume is missing.");

        IResult Pdf(HttpContext context, string id, bool download)
        {
            if (!versions.ContainsKey(id)) return Results.NotFound();
            context.Response.Headers.CacheControl = download ? "no-cache" : "public,max-age=31536000,immutable";
            return Results.File(Path.Combine(root, "versions", id + ".pdf"), "application/pdf",
                fileDownloadName: download ? $"Zack_LaCanna_Resume_{id}.pdf" : null, enableRangeProcessing: true);
        }
        IResult Latest(HttpContext context)
        {
            context.Response.Headers.CacheControl = "no-cache";
            return Results.File(Path.Combine(root, "versions", catalog.Latest + ".pdf"), "application/pdf", enableRangeProcessing: true);
        }
        IResult Viewer(HttpContext context)
        {
            context.Response.Headers.CacheControl = "no-cache";
            return Results.File(Path.Combine(root, "index.html"), "text/html");
        }
        IResult Catalog(HttpContext context)
        {
            context.Response.Headers.CacheControl = "no-cache";
            return Results.Json(catalog);
        }
        const string hostname = "resume.zacklacanna.dev";
        app.MapMethods("/", ["GET", "HEAD"], Viewer).RequireHost(hostname);
        app.MapMethods("/catalog.json", ["GET", "HEAD"], Catalog).RequireHost(hostname);
        app.MapMethods("/latest.pdf", ["GET", "HEAD"], Latest).RequireHost(hostname);
        app.MapMethods("/versions/{id}.pdf", ["GET", "HEAD"], (HttpContext context, string id) => Pdf(context, id, false)).RequireHost(hostname);
        app.MapMethods("/download/{id}", ["GET", "HEAD"], (HttpContext context, string id) => Pdf(context, id, true)).RequireHost(hostname);
        // The same viewer is available for local review without a custom hostname.
        app.MapMethods("/resumes/", ["GET", "HEAD"], Viewer);
        app.MapMethods("/resumes/catalog.json", ["GET", "HEAD"], Catalog);
        app.MapMethods("/resumes/latest.pdf", ["GET", "HEAD"], Latest);
        app.MapMethods("/resumes/download/{id}", ["GET", "HEAD"], (HttpContext context, string id) => Pdf(context, id, true));
    }

    private sealed record ResumeVersion(string Id, string Label, int Pages, string PublishedAt, string Sha256);
    private sealed record ResumeCatalog(string Latest, ResumeVersion[] Versions);
}
