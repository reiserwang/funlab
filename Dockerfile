# Fun Lab — static app + zero-dependency Node server (accounts in SQLite).
#   docker build -t funlab .
#   docker run -d -p 8000:8000 -v funlab-data:/data --name funlab funlab
FROM node:24-alpine
WORKDIR /app
COPY index.html styles.css i18n.js app.js audio.js profiles.js server.js README.md ./
COPY topics ./topics
ENV FUNLAB_DATA=/data
RUN mkdir -p /data && chown node:node /data
VOLUME /data
EXPOSE 8000
USER node
CMD ["node", "server.js"]
