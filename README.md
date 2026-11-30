# Zack LaCanna portfolio

The React + TypeScript + Vite portfolio lives in `modern/`. Both versions are packaged in the same ASP.NET Core app and use the same Azure App Service.

| Hostname | Site at `/` |
| --- | --- |
| `www.zacklacanna.dev` | Modern React portfolio |
| `zacklacanna.dev` | Modern React portfolio, if this hostname reaches the Azure app |
| `v1.zacklacanna.dev` | Original Blazor portfolio |
| Localhost / Azure default hostname | Original Blazor portfolio; React preview at `/v3/` |

Host routing is implemented in `Program.cs`. The React page can be served at `/` while its bundled assets remain under `/v3/assets/`; visitors do not need to use a `/v3/` URL. No filesystem symlink is involved.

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

`stage` builds the React app and replaces only the generated `wwwroot/v3/` directory. This directory is ignored by Git and recreated during deployment. Re-run `stage` after frontend edits when using the .NET server rather than Vite.

With the .NET host running, check coexistence, routes, and all production assets:

```sh
npm --prefix modern run check:host -- http://localhost:5022
```

## Edit content and design

- `modern/src/data.ts`: experience, projects, descriptions, technology lists, social links, and résumé import.
- `modern/src/main.tsx`: page sections, navigation, filtering, dialogs, and theme behavior.
- `modern/src/styles.css`: colors, typography, layouts, hover effects, and responsive styles.
- `modern/src/assets/`: optimized WebP derivatives of the original `wwwroot` artwork and profile image. Original assets are preserved. Labels and screenshots in artwork are illustrative; the text in `data.ts` supplies project facts.

The résumé is imported directly from `wwwroot/resume.pdf` and receives a hashed production URL. Refresh that source PDF to update both versions. The new site uses Google Fonts with local system font fallbacks.

Detail dialogs support native focus containment, Escape, closing via the backdrop, and returning focus to the originating card. Motion follows the visitor’s reduced-motion preference. Theme selection is stored locally when browser storage is available. Contact links open email or external profiles; there is no contact-form backend.

## Existing Azure deployment

The GitHub Actions workflow builds the React app, stages it into `wwwroot/v3/`, and then builds and publishes the ASP.NET Core project. It uses .NET 10 to match `ZackV2.csproj`. The existing Azure app name, production slot, and authentication secret references are retained.

When deployment is desired, the existing workflow deploys both versions to the same App Service. Host-specific endpoints serve React at `/` on the main domains and leave the original Blazor root available at `v1.zacklacanna.dev`. The React fallback applies to non-file routes on the main domains and to `/v3/` on any hostname; missing JS, image, and other file URLs still return 404.

### Custom-domain cutover

Public DNS inspection on November 29, 2026 found that `www` already points to `portfoliov2-gcb6bqf0b5gtdgdz.westcentralus-01.azurewebsites.net`. `v1` had no A or CNAME record. The bare domain had A records `3.33.251.168` and `15.197.225.128`; its forwarding configuration was not verified. The DNS authority is GoDaddy (`ns07.domaincontrol.com` and `ns08.domaincontrol.com`).

1. In Azure App Service `PortfolioV2`, add the custom hostname `v1.zacklacanna.dev` and obtain its domain verification ID. In GoDaddy, add TXT `asuid.v1` with that ID as needed for Azure ownership validation.
2. Add a GoDaddy CNAME with name `v1` and value `portfoliov2-gcb6bqf0b5gtdgdz.westcentralus-01.azurewebsites.net`. Use the current Azure default hostname if Azure reports a different value at cutover time. Do not add an A record for the same `v1` name.
3. Finish Azure hostname validation and enable HTTPS for `v1` using a managed certificate and SNI binding, if supported by the current App Service configuration. Verify the original site on `https://v1.zacklacanna.dev/`.
4. Verify the Azure runtime supports .NET 10, then deploy the reviewed code using the existing GitHub Actions workflow. This activates the modern site at `https://www.zacklacanna.dev/`; the existing `www` CNAME can stay.
5. Verify both hostnames, Blazor interactivity on `v1`, React assets and project popups on `www`, and the bare domain's redirect to `https://www.zacklacanna.dev/`. Preserve the current bare-domain DNS until its forwarding settings have been inspected. If the bare domain is mapped directly to Azure instead, add/verify that hostname and certificate too.

The extra hostname and certificate binding are Azure configuration steps; DNS alone does not select which version of the app to serve. Domain validation records must come from Azure, not be invented or copied from an unrelated app.

GoDaddy update completed November 29, 2026: added the `v1` CNAME to the same Azure target as `www`, and added TXT `asuid.v1` using the existing same-app `asuid.www` verification value. GoDaddy confirmed both saved records. The existing `www` CNAME and permanent (301) redirect from `zacklacanna.dev` to `https://www.zacklacanna.dev` were verified and preserved. Azure hostname binding, HTTPS certificate setup, and deployment of the local hostname-routing changes are still outstanding.

References: [Azure custom domains](https://learn.microsoft.com/en-us/azure/app-service/app-service-web-tutorial-custom-domain), [GoDaddy DNS records](https://www.godaddy.com/help/manage-dns-records-680).

Before deploying, verify that the Azure App Service runtime supports .NET 10; the local repository does not establish the current Azure runtime setting. No Azure changes or deployment were performed as part of the redesign.

For a manual publish, build/stage the frontend **before** publishing:

```sh
npm --prefix modern ci
npm --prefix modern run stage
dotnet publish ZackV2.csproj -c Release -o ./publish
```

The `publish` directory contains the combined site. Avoid publishing without staging the frontend first.
