# 리뷰용: rain753.js 셰이더가 WebGL1(GLSL ES 1.0)에서 컴파일·링크되는지 (섬 아님 · 빈 페이지 + three r128 WebGL1Renderer)
import asyncio, json, sys
from playwright.async_api import async_playwright
THREE="/home/user/HY-ENG/three.min.js"
RAIN="/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753/rain/rain753.js"
PROXY={"server":"http://127.0.0.1:9","bypass":"127.0.0.1,localhost"}
JS = r"""
() => {
  const out = {};
  const cv = document.createElement('canvas'); cv.width = 320; cv.height = 240; document.body.appendChild(cv);
  window.renderer = new THREE.WebGL1Renderer({canvas: cv});
  renderer.outputEncoding = THREE.sRGBEncoding;
  out.isWebGL2 = renderer.capabilities.isWebGL2; out.precision = renderer.capabilities.precision;
  const gl = renderer.getContext(); out.glVersion = gl.getParameter(gl.VERSION); out.sl = gl.getParameter(gl.SHADING_LANGUAGE_VERSION);
  window.scene = new THREE.Scene(); window.camera = new THREE.PerspectiveCamera(30, 320/240, 0.3, 300);
  camera.position.set(0, 9, 14); camera.lookAt(0, 0.45, 0); camera.updateMatrixWorld();
  window.camC = new THREE.Vector3(0, 0.45, 0); window.dirty = false;
  window.HOUSE = {place: () => 'yard', hero: () => ({g: {position: camC}})};
  window.PLV = () => 0; window.OLDDEV = false; window.YN = 14; window.VN = 12;
  window.sun = {intensity: 0.6}; window.hemiL = {intensity: 0.64};
  const errs = []; const oe = console.error; console.error = function(){ errs.push([].slice.call(arguments).join(' ')); oe.apply(console, arguments); };
  renderer.debug.checkShaderErrors = true;
  return out;
}
"""
JS2 = r"""
() => {
  const out = {};
  const errs = []; const oe = console.error; console.error = function(){ errs.push([].slice.call(arguments).join(' ').slice(0, 600)); };
  const ow = console.warn; console.warn = function(){ errs.push('W ' + [].slice.call(arguments).join(' ').slice(0, 600)); };
  RAIN.env(true, 'yard');
  for (let i = 0; i < 40; i++) { RAIN.tick(0.016); }
  renderer.render(scene, camera);
  const gl = renderer.getContext();
  out.err = gl.getError();
  out.programs = renderer.info.programs.length;
  out.progs = renderer.info.programs.map(p => ({name: p.name, diag: p.diagnostics ? JSON.stringify(p.diagnostics).slice(0, 400) : null}));
  out.calls = renderer.info.render.calls; out.tris = renderer.info.render.triangles;
  out.stats = RAIN.stats(false);
  // read back pixels: any non-zero alpha / colour where rain drawn
  const px = new Uint8Array(320 * 240 * 4); gl.readPixels(0, 0, 320, 240, gl.RGBA, gl.UNSIGNED_BYTE, px);
  let lit = 0; for (let i = 0; i < px.length; i += 4) if (px[i] + px[i+1] + px[i+2] > 30) lit++;
  out.litPx = lit;
  out.errs = errs;
  return out;
}
"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(proxy=PROXY, args=["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"])
        ctx = await b.new_context(service_workers="block", viewport={"width": 400, "height": 300})
        pg = await ctx.new_page()
        logs = []
        pg.on("console", lambda m: logs.append(m.type + ": " + m.text[:500]))
        await pg.set_content("<!doctype html><html><body style='margin:0;background:#000'></body></html>")
        await pg.add_script_tag(path=THREE)
        r1 = await pg.evaluate(JS)
        await pg.add_script_tag(path=RAIN)
        r2 = await pg.evaluate(JS2)
        print(json.dumps({"setup": r1, "run": r2}, ensure_ascii=False, indent=1))
        print("console:", json.dumps(logs[:20], ensure_ascii=False, indent=1))
        await b.close()
asyncio.run(main())
