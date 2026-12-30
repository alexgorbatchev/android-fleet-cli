# Image for `android-fleet server run`. The release workflow builds it from the release's Linux
# binaries, staged as dist/linux-<arch>/android-fleet; nothing is compiled here.
FROM debian:trixie-slim

ARG TARGETARCH
RUN install -d -o 65532 -g 65532 -m 0700 /data
COPY --chmod=0755 dist/linux-${TARGETARCH}/android-fleet /usr/local/bin/android-fleet
COPY LICENSE /usr/share/licenses/android-fleet/LICENSE

USER 65532:65532
ENV ANDROID_FLEET_DATA_DIR=/data ANDROID_FLEET_ADDRESS=0.0.0.0
VOLUME /data
# 7800: the page, only behind a sign-in proxy. 7801: machines and the command line.
EXPOSE 7800 7801
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s \
    CMD ["bash", "-c", "exec 3<>/dev/tcp/127.0.0.1/7801 && printf 'GET /api/cli/health HTTP/1.0\\r\\nHost: localhost\\r\\n\\r\\n' >&3 && grep -q '\"ok\":true' <&3"]
ENTRYPOINT ["android-fleet"]
CMD ["server", "run"]
