import {defineConfig} from "@playwright/test";
export default defineConfig({
 testDir:"./tests/browser",
 timeout:30000,
 use:{browserName:"chromium",baseURL:"http://127.0.0.1:4173",launchOptions:{args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]}},
 webServer:{command:"npm run dev -- --host 127.0.0.1 --port 4173 --strictPort",url:"http://127.0.0.1:4173",reuseExistingServer:false}
});
