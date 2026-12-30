# Zack LaCanna portfolio

The React + TypeScript + Vite portfolio lives in `modern/`. Both versions are packaged in the same ASP.NET Core app and use the same Azure App Service.

| Hostname | Site at `/` |
| --- | --- |
| `www.zacklacanna.dev` | Modern React portfolio |
| `zacklacanna.dev` | Modern React portfolio, if this hostname reaches the Azure app |
| `v1.zacklacanna.dev` | Original Blazor portfolio |
| `resume.zacklacanna.dev` | Resume viewer, download, and version archive |
| Localhost / Azure default hostname | Original Blazor portfolio; React preview at `/v3/` |

Host routing is implemented in `Program.cs` and `Services/ResumeEndpoints.cs`. The React page can be served at `/` while its bundled assets remain under `/v3/assets/`; visitors do not need to use a `/v3/` URL. No filesystem symlink is involved.

## Run the new site while editing

Requires Node.js 24 LTS (or another Node version supported by Vite 8).

```sh
cd modern
npm ci
npm run dev
```

Open the printed local address with `/v3/` appended, typically `http://127.0.0.1:5173/v3/`. Vite updates the page as files change. The React app works independently of the Blazor server during development.

## Run both versions together

Requires the .NET 10 SDK as well as Node.js.

```sh
npm --prefix modern ci
npm --prefix modern run stage
dotnet run --project ZackV2.csproj --launch-profile http
```

- Original: `http://localhost:5022/`
- Modern: `http://localhost:5022/v3/`

`stage` validates the resume catalog, stages its viewer and PDFs in `wwwroot/resumes/`, refreshes the compatible `wwwroot/resume.pdf`, and builds React into `wwwroot/v3/`. The generated directories are ignored by Git and recreated during deployment. Re-run `stage` after frontend edits when using the .NET server rather than Vite.

With the .NET host running, check coexistence, routes, and all production assets:

```sh
npm --prefix modern run check:host -- http://localhost:5022
```

## Edit content and design

- `modern/src/data.ts`: experience, projects, descriptions, technology lists, social links, and resume hostname.
- `modern/src/main.tsx`: page sections, navigation, filtering, dialogs, and theme behavior.
- `modern/src/styles.css`: colors, typography, layouts, hover effects, and responsive styles.
- `modern/src/assets/`: optimized WebP derivatives of the original `wwwroot` artwork and profile image. Original assets are preserved. Labels and screenshots in artwork are illustrative; the text in `data.ts` supplies project facts.

Resume buttons on both portfolios open `https://resume.zacklacanna.dev/`. See the versioned resume workflow below. The new portfolio uses Google Fonts with local system font fallbacks.

Detail dialogs support native focus containment, Escape, closing via the backdrop, and returning focus to the originating card. Motion follows the visitor’s reduced-motion preference. Theme selection is stored locally when browser storage is available. Contact links open email or external profiles; there is no contact-form backend.

## VPS deployment

The site is moving to the netcup VPS that also runs Greg's Garden Club. Pushes to `main` deploy to both Azure and the VPS until the DNS cutover. See [docs/vps.md](docs/vps.md) for how it runs, the setup and the cutover steps.

## Existing Azure deployment

The GitHub Actions workflow builds the React app, stages it into `wwwroot/v3/`, and then builds and publishes the ASP.NET Core project. It uses .NET 10 to match `ZackV2.csproj`. The existing Azure app name, production slot, and authentication secret references are retained.

When deployment is desired, the existing workflow deploys both versions to the same App Service. Host-specific endpoints serve React at `/` on the main domains and leave the original Blazor root available at `v1.zacklacanna.dev`. The React fallback applies to non-file routes on the main domains and to `/v3/` on any hostname; missing JS, image, and other file URLs still return 404.

### Domain setup

The main and v1 domains were verified live with HTTPS on November 29, 2026. GoDaddy manages DNS at `ns07.domaincontrol.com` and `ns08.domaincontrol.com`. Both subdomains use CNAME records pointing to `portfoliov2-gcb6bqf0b5gtdgdz.westcentralus-01.azurewebsites.net`, same-app `asuid` TXT verification, and Azure custom-hostname bindings with managed certificates and SNI SSL. The bare domain uses GoDaddy's permanent redirect to `https://www.zacklacanna.dev/`; preserve its managed A records.

The resume hostname reuses this same App Service and plan. It needs its own `resume` CNAME, `asuid.resume` TXT, Azure custom-hostname binding, and managed HTTPS certificate. DNS alone does not select the resume viewer. Verify live DNS and Azure state before changing configuration.

For a manual publish, build/stage the frontend **before** publishing:

```sh
npm --prefix modern ci
npm --prefix modern run stage
dotnet publish ZackV2.csproj -c Release -o ./publish
```

The `publish` directory contains the combined site. Avoid publishing without staging the frontend first.

## Versioned resumes

`resumes/catalog.json` selects the latest version and records archived PDF hashes. Published PDFs live in `resumes/versions/`, matching optional LaTeX sources in `resumes/source/`, and PDF page images in `resumes/previews/`. LaTeX stays outside the public web directory. The supplied November 29 upload is stored unchanged as `2026-11-29`; the previous website PDF is archived as `legacy`.

To publish another resume, use Node.js and Poppler's `pdftoppm` (install Poppler with your normal package manager if missing):

```sh
node scripts/add-resume.mjs /absolute/path/new-resume.pdf --id 2026-12-15 --label "December 15, 2026" --source /absolute/path/new-resume.tex
npm --prefix modern run stage
```

The LaTeX argument is optional. The helper renders every PDF page for reliable inline preview, adds an immutable version ID, and updates the latest pointer. It refuses to replace an existing version. Choose a new ID for revisions on the same date, such as `2026-12-15-r2`. Check the preview at `http://localhost:5022/resumes/`. Commit the new PDF, preview images, optional source, catalog, and refreshed compatible `wwwroot/resume.pdf`, then push to `main`. The existing GitHub Actions workflow stages and deploys the resume with both portfolios, without requiring new DNS records for each version.

| Resume URL | Behavior |
| --- | --- |
| `/` | Latest resume preview with version selection |
| `/?version=2026-11-29` | Preview a specific archived version |
| `/latest.pdf` | Stable alias for the latest PDF, revalidated on every request |
| `/versions/2026-11-29.pdf` | Permanent PDF for that version |
| `/download/2026-11-29` | Download with a named attachment |
| `/catalog.json` | Version metadata |

These short routes apply to `resume.zacklacanna.dev`. `/resumes/` offers the same viewer on localhost and the other app hostnames. The generated inline preview is an image of the actual PDF; Open PDF provides selectable text and the browser's PDF tools. Archived versions are cached as immutable, while the latest alias and catalog use `no-cache`. This pointer works across Azure deployments without relying on filesystem symlinks.

The original attached LaTeX source can be edited and compiled with `tectonic` before adding a new version. Resume PDF contents are preserved as supplied; website copy preferences do not silently rewrite an uploaded document.
