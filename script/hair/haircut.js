import * as THREE from 'three';
import { Hair } from './hair.js'

export class Haircut {

    constructor(hairNumber) {
        this.hairNumber = hairNumber;

        this.hairs = [];
    }

    init() {
        const qBase = new THREE.Vector3(3, 4, 0);
        const up = new THREE.Vector3(0, 1, 0);

        for (let hairID = 0; hairID < this.hairNumber; hairID++) {
            let offsetX = Math.random();
            let offsetZ = Math.random();
            this.hairs.push(new Hair(new THREE.Vector3(offsetX, 4.5, offsetZ)));

            this.hairs[hairID].alignAxisTo(up, qBase);

            for (let i = 0; i < 50; i++) {
                this.hairs[hairID].addElement(0.3, qBase.x, qBase.y, qBase.z);
            }
        }
    }

    addTo(scene) {
        for (let i = 0; i < this.hairNumber; i++) {
            scene.add(this.hairs[i].getMesh())
        }
    }

    update(F, t, k, c) {
        for (let i = 0; i < this.hairNumber; i++) {
            this.hairs[i].updatePhysics(F, t, k, c);
            this.hairs[i].update();
        }
    }
}