import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import Stats from 'three/addons/libs/stats.module.js';

import GUI from 'https://cdn.jsdelivr.net/npm/lil-gui@0.21/+esm';

import { Head } from './head/head.js'

const canvas = document.getElementById('canvas-container');
const stats = new Stats();
document.body.appendChild(stats.dom);

const scene = new THREE.Scene();
const fogColor = 0x111111;
scene.background = new THREE.Color(fogColor);
scene.fog = new THREE.Fog(fogColor, 10, 50);
const camera = new THREE.PerspectiveCamera(60, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);

const renderer = new THREE.WebGLRenderer();
renderer.setSize(canvas.clientWidth, canvas.clientHeight);
renderer.setAnimationLoop(animate);
canvas.appendChild(renderer.domElement);

const light = new THREE.AmbientLight(0xFFFFFF, 1);
scene.add(light);
const size = 100;
const divisions = 50;
const gridHelper = new THREE.GridHelper(size, divisions);
scene.add(gridHelper);

camera.position.set(0, 10, 20);

const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 5, 0);
controls.update();

/* -------------------------- UI -------------------------- */

const gui = new GUI({ container: canvas });

let obj = { x: 1, cheveux: 1000}
gui.add(obj, 'x', -10, 10);
gui.add(obj, 'cheveux', 1, 1000);


/* -------------------------- test cheveux -------------------------- */

let head = new Head(0, obj.cheveux);
const headGroup = new THREE.Group();
head.addToGroup(headGroup);
scene.add(headGroup);

window.addEventListener('resize', () => {
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
});

let k = 16;
let c = 8;
let kHead = 40;
let cHead = 6;
let gravity = -10;

let V = 0;
let A = 0;
let F = new THREE.Vector3();

let deltaT = 0.016;



function animate() {
    stats.begin();
    let x = new Date().getMilliseconds() < 500 ? 10 : -10;


    A = kHead * (x - headGroup.position.x) - cHead * V;
    A = THREE.MathUtils.clamp(A, -50, 50);
    V = V + A * deltaT;
    headGroup.position.x = headGroup.position.x + V * deltaT;
    F.x = -A;
    F.y = gravity;

    head.update(F, deltaT, k, c);

    renderer.render(scene, camera);

    stats.end();
}
