# Build stage
FROM eclipse-temurin:21-jdk AS build
WORKDIR /app
COPY . .
RUN mkdir -p bin && find src -name "*.java" > sources.txt && javac -d bin @sources.txt

# Run stage
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/bin ./bin
COPY --from=build /app/web ./web
ENV PORT=8080
EXPOSE 8080
CMD ["java", "-cp", "bin", "src.SmartContactManagerApp"]
