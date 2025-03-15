## Contribution


This project uses {issue number}-{issue-name} for branch names.

When contributing, first pull main and perform a rebase locally:

```
git checkout main && git pull
git checkout feature && git rebase main
```

Always run prettier to format code before pushing:

```
pnpm exec prettier . --write
```

Finally push feature branch:

```
git push
```

## Installation

### Getting started

Next, create a `.env` file in the root of the project directory and add the necessary environment variables. Use `.env.template` as a reference.

```sh
# Install dependencies
pnpm i

# Start the development server
pnpm dev
```

## Tech stack

This is a [T3 Stack](https://create.t3.gg/) project bootstrapped with `create-t3-app`. Refer to the respective documentation of the following technologies:

- [Next.js](https://nextjs.org)
- [NextAuth.js](https://next-auth.js.org)
- [Prisma](https://prisma.io)
- [Tailwind CSS](https://tailwindcss.com)
- [tRPC](https://trpc.io)
- [Zod](https://github.com/colinhacks/zod)
