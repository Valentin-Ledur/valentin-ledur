import * as THREE from 'three';

/* variables temporaires */

/* updatePhysics */
const alpha = 0.02;

let vec = new THREE.Vector3();
let qi = new THREE.Vector3();
let qi2 = new THREE.Vector3();

/* update */
let omega = new THREE.Vector3();
let omegaNormalized = new THREE.Vector3();
let T = new THREE.Vector3();
let U = new THREE.Vector3();
let V = new THREE.Vector3();
let omegaNorme = 0;
let R = new THREE.Vector3();

let cos = 0;
let sin = 0;

let tmp1 = new THREE.Vector3();
let tmp2 = new THREE.Vector3();
let newT = new THREE.Vector3();
let newU = new THREE.Vector3();
let newV = new THREE.Vector3();

export class Hair {
    constructor(p0) {
        this.elements = [];

        this.p0 = p0;

        this.F0 = {
            t0: new THREE.Vector3(0, 1, 0),
            u0: new THREE.Vector3(1, 0, 0),
            v0: new THREE.Vector3(0, 0, 1)
        };

        this.points = [];
        this.frames = [];
    }

    alignAxisTo(targetDir, q0) {
        const currentAxis = new THREE.Vector3()
            .addScaledVector(this.F0.t0, q0.x)
            .addScaledVector(this.F0.u0, q0.y)
            .addScaledVector(this.F0.v0, q0.z)
            .normalize();

        const rot = new THREE.Quaternion().setFromUnitVectors(
            currentAxis,
            targetDir.clone().normalize()
        );
        this.F0.t0.applyQuaternion(rot);
        this.F0.u0.applyQuaternion(rot);
        this.F0.v0.applyQuaternion(rot);
    }

    addElement(l, k0, k1, k2) {
        this.elements.push({
            l: l,
            q: new THREE.Vector3(k0, k1, k2),
            q0: new THREE.Vector3(k0, k1, k2),
            vitDef: new THREE.Vector3()
        })
    }

    update(vertices, vertexOffset) {
        this.points = [];
        this.frames = [];

        let currentP = this.p0.clone();
        let currentF = {
            t: this.F0.t0.clone(),
            u: this.F0.u0.clone(),
            v: this.F0.v0.clone()
        }

        let k = 0;

        this.points.push(currentP.clone());
        vertices[(vertexOffset + k) * 3] = currentP.x;
        vertices[(vertexOffset + k) * 3] = currentP.y;
        vertices[(vertexOffset + k) * 3] = currentP.z;


        for (const elmt of this.elements) {
            k++;
            this.frames.push({
                t: currentF.t.clone(),
                u: currentF.u.clone(),
                v: currentF.v.clone()
            });
            omega.set(0, 0, 0);

            T.copy(currentF.t);
            T.multiplyScalar(elmt.q.x);
            U.copy(currentF.u);
            U.multiplyScalar(elmt.q.y);
            V.copy(currentF.v);
            V.multiplyScalar(elmt.q.z);

            omega.add(T).add(U).add(V);

            omegaNorme = omega.length();

            if (omegaNorme < 0.00001) {
                // R
                R.copy(currentP);
                R.addScaledVector(currentF.t, elmt.l);

            } else {
                omegaNormalized.copy(omega).divideScalar(omegaNorme);
                cos = Math.cos(omegaNorme * elmt.l);
                sin = Math.sin(omegaNorme * elmt.l)

                // T

                tmp1.copy(omegaNormalized).multiplyScalar(currentF.t.dot(omegaNormalized));
                tmp2.subVectors(currentF.t, tmp1).multiplyScalar(cos);
                newT.addVectors(tmp1, tmp2);

                tmp2.crossVectors(omegaNormalized, currentF.t);
                newT.addScaledVector(tmp2, sin)

                // U

                tmp1.copy(omegaNormalized).multiplyScalar(currentF.u.dot(omegaNormalized));
                tmp2.subVectors(currentF.u, tmp1).multiplyScalar(cos);
                newU.addVectors(tmp1, tmp2);

                tmp2.crossVectors(omegaNormalized, currentF.u);
                newU.addScaledVector(tmp2, sin)

                // V

                tmp1.copy(omegaNormalized).multiplyScalar(currentF.v.dot(omegaNormalized));
                tmp2.subVectors(currentF.v, tmp1).multiplyScalar(cos);
                newV.addVectors(tmp1, tmp2);

                tmp2.crossVectors(omegaNormalized, currentF.v);
                newV.addScaledVector(tmp2, sin)

                // R

                tmp1.copy(omegaNormalized).multiplyScalar(currentF.t.dot(omegaNormalized));
                R.copy(currentP);
                R.addScaledVector(tmp1, elmt.l);
                tmp2.subVectors(currentF.t, tmp1);
                R.addScaledVector(tmp2, sin / omegaNorme);
                tmp2.crossVectors(omegaNormalized, currentF.t);
                R.addScaledVector(tmp2, (1 - cos) / omegaNorme);

                currentF.t.copy(newT);
                currentF.u.copy(newU);
                currentF.v.copy(newV);
            }
            currentP.copy(R);
            this.points.push(R.clone());
            vertices[(vertexOffset + k) * 3] = R.x;
            vertices[(vertexOffset + k) * 3] = R.y;
            vertices[(vertexOffset + k) * 3] = currentP.z;
        }

        return vertexOffset + k + 1;
    }

    updatePhysics(F, t, k, c) {
        let hairEnd = this.points[this.points.length - 1];

        for (let i = 0; i < this.elements.length; i++) {
            vec.subVectors(hairEnd, this.points[i]);
            vec.cross(F);

            qi.x = vec.dot(this.frames[i].t);
            qi.y = vec.dot(this.frames[i].u);
            qi.z = vec.dot(this.frames[i].v);

            qi2.subVectors(this.elements[i].q, this.elements[i].q0);
            qi2.multiplyScalar(-k);
            qi2.addScaledVector(this.elements[i].vitDef, -c);
            qi2.addScaledVector(qi, alpha);

            this.elements[i].vitDef.addScaledVector(qi2, t);
            this.elements[i].q.addScaledVector(this.elements[i].vitDef, t);
        }
    }

    getMesh() {
        this.update();

        const hairMesh = new THREE.Line(this.geometry, this.material);

        return hairMesh;
    }

    getNbPoints() {
        return this.points.length;
    }
}