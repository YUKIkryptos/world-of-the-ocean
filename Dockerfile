# 联机转发服务器（online-server）的镜像，供 Render 等平台直接从仓库根目录构建。
FROM node:24-alpine
WORKDIR /app
COPY online-server/package.json online-server/package-lock.json ./
RUN npm ci --omit=dev
COPY online-server/server.js ./
USER node
ENV PORT=8787
EXPOSE 8787
CMD ["node", "server.js"]
