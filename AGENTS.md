<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Admin editors register unsaved state and discard/overview callbacks with the shared AdminNavigationProvider; all category returns and route exits use this guard to prevent silent loss and clear discarded previews.
- Every destructive action in the admin panel (deleting a post, a repeatable block or similar) must ask for confirmation in a dialog before any data is mutated, so nothing disappears from the site on a single click.
- Generated customer-case images are bundled imports in the reference seed data; existing content merging supplies them only when no customer image is set, preserving editorial replacements.
- Header navigation uses a separate grouped configuration from the flat footer links, retaining existing page URLs while supporting desktop dropdowns and mobile expandable groups.
- Local office landing pages share a presentation component and static per-city copy/metadata; contact details use the existing site settings so editorial changes remain consistent.
- Public detail routes that admin previews open (/aktuellt/$slug, /tjanster/$slug) accept ?forhandsvisning=1 and skip the server notFound, because unsaved drafts live in browser localStorage while the preview flag stays per tab in sessionStorage; drafts render after hydration and are removed on save or discard.
- Admin saves to Supabase call .select() and treat zero returned rows as a failure, so writes silently blocked by row-level security never show as saved.
- Certification logos are optional URLs in the existing site settings JSON and reuse the admin image uploader; public trust sections preserve text and fallback icons so existing settings need no migration.
- Header and homepage hero trust band share the wider masthead-shell utility; homepage hero copy is independently left-aligned with a dedicated overlay so other page widths and hero treatments remain unchanged.
- Customer references are hidden publicly via VISA_KUNDREFERENSER in src/content/site.ts (nav, homepage, sitemap, routes 404 except admin preview), so cases can be prepared in admin before launch.
- Shared admin string-list fields preserve blank lines during typing and remove empty items only on blur, so Enter can create new rows without publishing empty bullets.
- Admin drag sorting uses a shared dnd-kit list and persists only sort_order for opted-in sections, including articles; the inbox remains date-sorted. Disable edits while ordering saves and reload actual rows after a failure because multi-row updates can partially succeed.
- Article ordering uses the same pure resolver in admin and public queries: numbered positions first, then publication date descending and ID for ties; this preserves older rows without positions and keeps homepage, overview and previews consistent.
- Visitor consent is read and written only through src/lib/consent.ts, with the Consent Mode defaults script first in the root head() scripts; the single CookieBanner is mounted in the root shell outside #sajt-rot so it can make the page inert, and future tracking tags must gate on canTrack.
- Optional page images live in the existing `sidor` JSON as `avsnitt` (text + image blocks) and `galleri` (photo grid), rendered by the shared src/components/site/SidBilder.tsx, which hides empty entries; extend other pages by adding the two schema groups and components rather than new tables.
- Repeatable blocks in the admin JSON forms (UpprepadLista) are drag-sortable with dnd-kit using component-local ids kept in step with the array, because the stored items have no ids; array order in the JSON is the public display order.
- A page's built-in text+image section joins the sortable optional `avsnitt` list as a fixed, non-deletable box; its position is stored as a number beside the array (e.g. `bodyPlats`) and resolved by src/lib/content/fastAvsnitt.ts in both admin and public rendering, so existing JSON needs no migration.
- Admin image uploads pass web-ready JPEG/WebP/AVIF files through untouched and only re-encode oversized or heavy files (pure rule `behallOriginal` in src/lib/admin/imageCompressor.ts), because re-encoding an already exported photo visibly softens hero images. The homepage background image is stricter: its `original` field flag bypasses both cropping and compression so the exact uploaded file is stored.
- The homepage hero photo is rendered static with no transform, parallax or scaling, because a transformed layer is resampled by the browser and visibly softens the photo.
- Admin routes always require a server-validated Supabase user with the `admin` role in `user_roles`; never restore the old sessionStorage demo login, while public content may retain its demo fallback.
- Signed-in password changes use the existing Supabase Auth client with current_password and password, validate matching new passwords, and confirm the returned user before reporting success; the dialog never navigates away from unsaved content.
- Editorial text shown to visitors renders through src/components/site/TextMedLankar.tsx (parser in src/lib/content/lankar.ts), which links bare URLs and [text](address) and allows only http(s), internal paths, mailto and tel; text placed inside an existing link, a card or page metadata uses utanLankar instead, because nested links are invalid and raw markup must not reach search results.
- Every public route loader awaits all queries its page suspends on (page text via sidaQuery plus its lists), because a query left to the component streams in after the shell and visitors briefly see only header and footer.
- The router is wired to React Query with setupRouterSsrQueryIntegration, so data the server loaders fetched is dehydrated into the page; without it the browser starts with an empty cache, suspends during hydration and briefly shows only header and footer.
