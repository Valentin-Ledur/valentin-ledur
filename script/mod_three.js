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

let lastX = headGroup.position.x;
let coef = 0.02;

function animate() {

    if (headGroup.position.x != obj.x) {
        headGroup.position.x = lastX + coef * (obj.x - lastX);
        lastX = headGroup.position.x;
    }

    renderer.render(scene, camera);
}
