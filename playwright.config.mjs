import {defineConfig} from "@playwright/test";
const production=process.env.CUBEMIND_PRODUCTION==="1";
export default defineConfig({
 testDir:"./tests/browser",
 timeout:30000,
 use:{browserName:"chromium",baseURL:production?"http://127.0.0.1:4173/RubixCube/":"http://127.0.0.1:4173",launchOptions:{args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]}},
 webServer:{command:production?"npx vite preview --base /RubixCube/ --host 127.0.0.1 --port 4173 --strictPort":"npm run dev -- --host 127.0.0.1 --port 4173 --strictPort",url:production?"http://127.0.0.1:4173/RubixCube/":"http://127.0.0.1:4173",reuseExistingServer:false}
});
