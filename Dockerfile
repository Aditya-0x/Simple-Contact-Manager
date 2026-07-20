# Build stage
FROM openjdk:21-slim AS build
WORKDIR /app
COPY . .
RUN javac -d bin src/*.java

# Run stage
FROM openjdk:21-slim
WORKDIR /app
COPY --from=build /app/bin ./bin
COPY --from=build /app/web ./web
ENV PORT=8080
EXPOSE 8080
CMD ["java", "-cp", "bin", "src.SmartContactManagerApp"]
