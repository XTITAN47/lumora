# ---- Build stage ----
FROM maven:3.9-eclipse-temurin-25 AS builder
WORKDIR /app

# Cache dependencies (Maven, since your project uses pom.xml)
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Build the JAR
COPY src ./src
RUN mvn clean package -DskipTests -B

# ---- Runtime stage ----
FROM eclipse-temurin:25-jre-noble
WORKDIR /app
COPY --from=builder /app/target/*.jar app.jar

# Your app runs on 8080 and expects UTC (matches your maven plugin config)
EXPOSE 8080
ENTRYPOINT ["java", "-Duser.timezone=UTC", "-jar", "app.jar"]