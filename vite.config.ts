import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import yaml from "js-yaml";

function yamlPlugin(): Plugin {
  return {
    name: "vite-plugin-yaml-simple",
    transform(src, id) {
      if (id.endsWith(".yaml") || id.endsWith(".yml")) {
        const data = yaml.load(src);
        return {
          code: `export default ${JSON.stringify(data)};`,
          map: null,
        };
      }
      return null;
    },
  };
}

export default defineConfig({
  plugins: [react(), yamlPlugin()],
  base: "/",
  server: {
    host: "0.0.0.0",
    port: 4321,
  },
});
