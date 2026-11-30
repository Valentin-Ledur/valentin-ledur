import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

import GUI from 'https://cdn.jsdelivr.net/npm/lil-gui@0.21/+esm';

import { Head } from './head/head.js'

const canvas = document.getElementById('canvas-container');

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

camera.position.set(0, 5, 15);

const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 5, 0);
controls.update();

/* -------------------------- UI -------------------------- */

const gui = new GUI({ container: canvas });

let obj = { x: 1 }
gui.add(obj, 'x', -10, 10);


/* -------------------------- test cheveux -------------------------- */

let head = new Head(0, 10);
const headGroup = new THREE.Group();
head.addToGroup(headGroup);
scene.add(headGroup);

window.addEventListener('resize', () => {
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
});

let k = 40;
let c = 6;
let gravity = 10;

let lastX = headGroup.position.x;
let lastV = 0;
let V = 0;
let A = 0;
let coef = 0.02;
let F = new THREE.Vector3();

let deltaT = 0.016;

function animate() {

    headGroup.position.x = lastX + coef * (obj.x - lastX);
    V = (headGroup.position.x - lastX) / deltaT;
    A = (V - lastV) / deltaT;
    A = THREE.MathUtils.clamp(A, -10, 10);
    F.x = -A;
    F.y = gravity;

    lastV = V;
    lastX = headGroup.position.x;

    head.update(F, deltaT, k, c);

    if (Math.abs(F.x) > 0.1)
        console.log(F.x);

    renderer.render(scene, camera);
}
