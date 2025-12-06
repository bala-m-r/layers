# Lombok Setup Instructions

Lombok is configured in the project, but you need to enable annotation processing in your IDE.

## For IntelliJ IDEA:

1. **Install Lombok Plugin:**
   - Go to `File` → `Settings` → `Plugins`
   - Search for "Lombok"
   - Install the Lombok plugin
   - Restart IntelliJ

2. **Enable Annotation Processing:**
   - Go to `File` → `Settings` → `Build, Execution, Deployment` → `Compiler` → `Annotation Processors`
   - Check "Enable annotation processing"
   - Click `Apply` and `OK`

3. **Enable Lombok Plugin:**
   - Go to `File` → `Settings` → `Build, Execution, Deployment` → `Compiler` → `Annotation Processors`
   - Make sure "Obtain processors from project classpath" is checked

4. **Rebuild Project:**
   - `File` → `Invalidate Caches / Restart` → `Invalidate and Restart`
   - Or `Build` → `Rebuild Project`

## For Eclipse:

1. **Install Lombok:**
   - Download lombok.jar from https://projectlombok.org/download
   - Run: `java -jar lombok.jar`
   - Select your Eclipse installation
   - Click "Install/Update"
   - Restart Eclipse

2. **Enable Annotation Processing:**
   - Right-click project → `Properties`
   - Go to `Java Compiler` → `Annotation Processing`
   - Check "Enable annotation processing"
   - Go to `Java Compiler` → `Annotation Processing` → `Factory Path`
   - Check "Enable project specific settings"
   - Add lombok jar to factory path

## For VS Code:

1. **Install Extension:**
   - Install "Language Support for Java" extension
   - Install "Lombok Annotations Support for VS Code" extension

2. **Configure Settings:**
   - Open `.vscode/settings.json`
   - Add:
   ```json
   {
     "java.jdt.ls.lombokSupport.enabled": true
   }
   ```

## Verify Lombok is Working:

After setup, you should see getters/setters in code completion. You can also:

1. Clean and rebuild the project:
   ```bash
   mvn clean compile
   ```

2. Check if classes compile without errors

3. Try using getters/setters in your code - they should be available via autocomplete

## Troubleshooting:

If Lombok still doesn't work:

1. **Maven Clean and Rebuild:**
   ```bash
   mvn clean install -U
   ```

2. **Check IDE Logs:**
   - IntelliJ: `Help` → `Show Log in Explorer`
   - Look for Lombok-related errors

3. **Manual Verification:**
   - Try using `user.getUsername()` in your code
   - If it compiles, Lombok is working
   - If not, check annotation processing settings

4. **Alternative: Use Explicit Getters/Setters:**
   If Lombok continues to cause issues, you can manually add getters/setters or use IDE generation:
   - Right-click in class → `Generate` → `Getter and Setter`

