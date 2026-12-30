import * as T from 'three'
import { dates, colors, monthOf } from '../utils/dates'

// One GPU draw for all 365 billboard sprites. The fragment shader draws
// the lit surface, bloom, day rings, favorite flare and completion star.
export function createOrbs() {
  const geometry = new T.BufferGeometry()
  const position = new T.BufferAttribute(new Float32Array(365 * 3), 3)
  const flags = new T.BufferAttribute(new Float32Array(365 * 4), 4)
  const info = new T.BufferAttribute(new Float32Array(365 * 3), 3)
  geometry.setAttribute('position', position)
  geometry.setAttribute('flags', flags)
  geometry.setAttribute('info', info)
  const rgb = dates.flatMap((_, i) =>
    new T.Color(colors[monthOf(i)]).convertLinearToSRGB().toArray(),
  )
  geometry.setAttribute('tint', new T.Float32BufferAttribute(rgb, 3))
  const uniforms = {
    time: { value: 0 },
    size: { value: 1 },
    glow: { value: 1 },
    wave: { value: -2 },
    calendar: { value: 0 },
    blue: { value: 0 },
  }
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    depthTest: false,
    vertexShader: `
      attribute vec3 tint,info;
      attribute vec4 flags;
      uniform float size,time,wave,blue;
      varying vec3 color;
      varying vec4 status;
      varying float light,phase;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        phase=info.x*93.72+time*(1.3+fract(info.x*23.1));
        float pulse=sin(phase);
        float flash=1.-smoothstep(.0,.125,abs(wave-info.x/365.));
        gl_PointSize=size*info.y*(1.+.045*pulse+.4*flash)*clamp(6./-p.z,.66,2.7);
        status=flags;
        color=mix(tint,vec3(.23,.68,1.),blue);
        if(flags.y>.5)color=vec3(1.);
        if(flags.x>.5)color=vec3(1.,.71,.16);
        light=info.z*(.91+.09*pulse+flash*1.8);
      }`,
    fragmentShader: `
      varying vec3 color;
      varying vec4 status;
      varying float light,phase;
      uniform float glow,time,calendar;
      float flare(vec2 p){
        p=abs(p);
        return max(0.,1.-length(p)*3.2-abs(p.x*p.y)*160.);
      }
      void main(){
        vec2 p=(gl_PointCoord-.5)*8.;
        float r=length(p);
        if(r>4.)discard;
        float a=atan(p.y,p.x);
        float radius=1.;
        if(status.x>.5) radius=.89+.39*cos(5.*a+1.57);
        float d=r/radius;
        float body=1.-smoothstep(.82,1.04,d);
        vec3 surface=mix(color*.84,vec3(1.),.63*(1.-smoothstep(.08,.94,length(p+vec2(.18,.25)))));
        surface+=.27*(1.-smoothstep(.0,.34,length(p+vec2(.25,.29))));
        float bloom=(.34*exp(-r*r*.36)+.18*exp(-r*r*.17))*glow;
        vec3 c=body*surface+color*bloom;
        if(calendar>.5 && status.x<.5)c=(body*.72+bloom)*color;
        if(status.z>.5){
          c+=color*(.44+.17*sin(phase))*(1.-smoothstep(.03,.17,abs(r-1.35)));
          c+=vec3(1.,.93,.76)*flare(p*.47+vec2(-.56,.46))*(1.5+.46*sin(phase));
        }
        if(status.y>.5 || status.w>.5){
          float s=status.w>.5?2.25:1.85;
          float ring=1.-smoothstep(.04,.15,abs(r-s));
          c+=vec3(.8,.92,1.)*ring*(.72+.25*sin(time*2.));
          c+=vec3(1.)*(1.-smoothstep(.15,.31,length(p-s*vec2(cos(time*1.8),sin(time*1.8)))));
          if(status.y>.5 && status.w>.5)c+=vec3(.4,.79,1.)*(1.-smoothstep(.03,.12,abs(r-1.78)));
        }
        gl_FragColor=vec4(c,light*min(1.,max(max(c.r,c.g),c.b)*4.));
      }`,
  })
  const mesh = new T.Points(geometry, material)
  mesh.frustumCulled = false
  return { mesh, position, flags, info, uniforms }
}
