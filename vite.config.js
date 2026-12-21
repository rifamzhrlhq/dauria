import { defineConfig } from "vite";
import laravel from "laravel-vite-plugin";
import react from "@vitejs/plugin-react";

export default defineConfig({
    plugins: [
        laravel({
            input: "resources/js/app.jsx",
            refresh: true,
        }),
        react(),
    ],
    server: {
        host: "127.0.0.1",
        port: 5173,
        strictPort: true,
        origin: "http://127.0.0.1:5173",
        cors: {
            origin: ["http://dauria.id", "http://localhost", "http://127.0.0.1", "http://127.0.0.1:8000", "http://localhost:8000"],
        },
        watch: {
            ignored: ["**/vendor/**", "**/node_modules/**", "**/storage/**"],
        },
    },
});