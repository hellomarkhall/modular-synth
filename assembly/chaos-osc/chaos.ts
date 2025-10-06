let x:f32 = 0.01, y:f32 = 0.0, z:f32 = 0.0;
const OUT_FRAMES:i32 = 128;
let outBuf = new StaticArray<f32>(OUT_FRAMES);

function step(sigma:f32, rho:f32, beta:f32, dt:f32): void {
  let dx1 = sigma*(y - x);
  let dy1 = x*(rho - z) - y;
  let dz1 = x*y - beta*z;

  let x2 = x + 0.5*dt*dx1;
  let y2 = y + 0.5*dt*dy1;
  let z2 = z + 0.5*dt*dz1;

  let dx2 = sigma*(y2 - x2);
  let dy2 = x2*(rho - z2) - y2;
  let dz2 = x2*y2 - beta*z2;

  let x3 = x + 0.5*dt*dx2;
  let y3 = y + 0.5*dt*dy2;
  let z3 = z + 0.5*dt*dz2;

  let dx3 = sigma*(y3 - x3);
  let dy3 = x3*(rho - z3) - y3;
  let dz3 = x3*y3 - beta*z3;

  let x4 = x + dt*dx3;
  let y4 = y + dt*dy3;
  let z4 = z + dt*dz3;

  let dx4 = sigma*(y4 - x4);
  let dy4 = x4*(rho - z4) - y4;
  let dz4 = x4*y4 - beta*z4;

  x += dt*(dx1 + 2.0*dx2 + 2.0*dx3 + dx4)/6.0;
  y += dt*(dy1 + 2.0*dy2 + 2.0*dy3 + dy4)/6.0;
  z += dt*(dz1 + 2.0*dz2 + 2.0*dz3 + dz4)/6.0;
}

export function _get_output_buffer_ptr(): i32 {
  return changetype<i32>(outBuf);
}

export function _process(outPtr:i32, frames:i32, sigma:f32, rho:f32, beta:f32, rate:f32, gain:f32, sampleRate:f32): void {
  let dt:f32 = rate * 50.0 / sampleRate;
  let ptr = outPtr != 0 ? outPtr : changetype<i32>(outBuf);
  let n = frames < OUT_FRAMES ? frames : OUT_FRAMES;
  for (let i:i32 = 0; i < n; i++) {
    step(sigma, rho, beta, dt);
    let v = <f32>Math.tanh(<f64>(x * 0.05)) * gain;
    store<f32>(ptr + (i<<2), v);
  }
}
