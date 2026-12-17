FROM --platform=$BUILDPLATFORM oven/bun:1.4.5 AS build

ENV HUSKY=0

WORKDIR /repo
COPY . .
RUN bun install --frozen-lockfile
RUN cd apps/server && bun run server:build

FROM oven/bun:1.4.5-slim

ARG ENGINE_PACKAGE="@nextmail/engine@0.2.0"

ENV NODE_ENV=production \
    SERVER_HOST=0.0.0.0 \
    SERVER_DATA_DIR=/data \
    ENGINE_SMTP_HOST=0.0.0.0 \
    ENGINE_SMTP_PORT=25

WORKDIR /opt/opensend

COPY --from=build /repo/apps/server/package ./node_modules/@open-send/server
COPY --from=build /repo/apps/server/deploy/docker-entrypoint.sh /usr/local/bin/opensend-server

RUN chmod 755 /usr/local/bin/opensend-server \
    && printf '{"private":true}\n' >package.json \
    && if [ -n "$ENGINE_PACKAGE" ]; then bun add "$ENGINE_PACKAGE"; fi \
    && mkdir -p /data /tls \
    && chown -R bun:bun /data /tls

USER bun
VOLUME /data
EXPOSE 3000 25 465

HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
    CMD bun -e "const port = process.env.SERVER_PORT || process.env.PORT || 3000; const answer = await fetch('http://127.0.0.1:' + port + '/v1/health'); process.exit(answer.ok ? 0 : 1)"

ENTRYPOINT ["opensend-server"]
CMD ["start"]
