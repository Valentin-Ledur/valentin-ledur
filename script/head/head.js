import * as THREE from 'three';
import { Haircut } from '../hair/haircut.js'

export class Head {

    constructor(position, hairNumber, nbElements) {
        this.haircut = new Haircut(hairNumber, nbElements);
        this.haircut.init();

        const geometry = new THREE.SphereGeometry(5, 16, 16);
        const material = new THREE.MeshBasicMaterial({ color: 0xF5F5DC });
        this.face = new THREE.Mesh(geometry, material);
    }

    addToGroup(group) {
        group.add(this.face);
        this.haircut.addTo(group);
    }

    addToScene(scene) {
        this.haircut.addTo(scene);

        scene.add(this.face);
    }

    update(F, t, k, c) {
        this.haircut.update(F, t, k, c);
    }
}