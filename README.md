# slack-webhook

A tiny Slack OAuth app: visit it and it sends you through Slack, then shows an
incoming webhook URL for whatever channel you pick.

## How it works

- `GET /` redirects to Slack's `oauth/v2/authorize` with the `incoming-webhook` scope.
- Slack redirects back to `/callback` with a code.
- The server exchanges the code via `oauth.v2.access` and prints the webhook URL.

## Slack app setup

1. Create an app at https://api.slack.com/apps.
2. Under **OAuth & Permissions**, add the redirect URL
   `https://slack.poespas.me/callback`.
3. Under **Incoming Webhooks**, toggle it **On**.
4. Copy the **Client ID** and **Client Secret** into `.env`.

## Run with Docker

```sh
cp .env.example .env   # fill in the Slack credentials
docker compose up -d --build
```

Then open https://slack.poespas.me/ and grab the webhook URL.

## Run without Docker

```sh
cp .env.example .env
npm start
```

## Environment variables

| Variable              | Description                                      | Default                  |
| --------------------- | ------------------------------------------------ | ------------------------ |
| `SLACK_CLIENT_ID`     | Slack app client ID                              | required                 |
| `SLACK_CLIENT_SECRET` | Slack app client secret                          | required                 |
| `PUBLIC_URL`          | Public base URL (redirect = `<PUBLIC_URL>/callback`) | `https://slack.poespas.me` |
| `PORT`                | Port the server listens on                       | `3000`                   |
