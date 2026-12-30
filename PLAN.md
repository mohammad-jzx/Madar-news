# Architecture and implementation plan
1. Content model: PostgreSQL and Prisma define articles, translations, categories, tags, media, accounts and editorial records.
2. Content service: Express exposes paginated public article, category, search and homepage endpoints.
3. Reader experience: React and Vite render an Arabic-first responsive editorial homepage, category and article pages. Tailwind provides utility styling.
4. Publishing workspace: editorial forms manage articles and categories against the content service.
5. Delivery: seed realistic demonstration content, document setup and verify builds.

