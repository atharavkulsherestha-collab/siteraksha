FROM mcr.microsoft.com/playwright:v1.50.0-noble

WORKDIR /app

# Install dependencies and Chromium binary matching package.json playwright version
COPY package.json package-lock.json ./
RUN npm ci && npx playwright install chromium

# Copy application source
COPY . .

# Build-time public env vars (pass via Render/Railway build args or environment)
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
ENV NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL}
ENV NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=${NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY}
ENV NEXT_TELEMETRY_DISABLED=1

RUN npm run build

ENV NODE_ENV=production
ENV NODE_OPTIONS="--max-old-space-size=380"
ENV PORT=10000

EXPOSE 10000

CMD ["sh", "-c", "npx next start -H 0.0.0.0 -p ${PORT:-10000}"]
