import * as THREE from 'three';

export class Hair {
    constructor(p0) {
        this.elements = [];

        this.p0 = p0;

        this.F0 = {
            t0: new THREE.Vector3(0, 1, 0),
            u0: new THREE.Vector3(1, 0, 0),
            v0: new THREE.Vector3(0, 0, 1)
        };

        this.geometry = new THREE.BufferGeometry();
        this.material = new THREE.LineBasicMaterial({
            color: 0xFFFF00,
            linewidth: 1
        });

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

    update() {
        this.points = [];
        this.frames = [];

        let currentP = this.p0.clone();
        let currentF = {
            t: this.F0.t0.clone(),
            u: this.F0.u0.clone(),
            v: this.F0.v0.clone()
        }

        this.points.push(currentP.clone());

        for (const elmt of this.elements) {
            this.frames.push({
                t: currentF.t.clone(),
                u: currentF.u.clone(),
                v: currentF.v.clone()
            });

            let omega = new THREE.Vector3();

            let T = currentF.t.clone().multiplyScalar(elmt.q.x);
            let U = currentF.u.clone().multiplyScalar(elmt.q.y);
            let V = currentF.v.clone().multiplyScalar(elmt.q.z);

            omega.add(T).add(U).add(V);

            let omegaNorme = omega.length();

            let R;

            if (omegaNorme < 0.00001) {
                // R
                R = currentP.clone().add(currentF.t.clone().multiplyScalar(elmt.l));
                currentP = R;

            } else {
                let omegaNormalized = omega.clone().normalize();

                let dotProductT = currentF.t.dot(omegaNormalized);
                let dotProductU = currentF.u.dot(omegaNormalized);
                let dotProductV = currentF.v.dot(omegaNormalized);

                // T
                let part1T = omegaNormalized.clone().multiplyScalar(dotProductT);
                let part2T = currentF.t.clone().sub(part1T).multiplyScalar(Math.cos(omegaNorme * elmt.l));
                let part3T = omegaNormalized.clone().cross(currentF.t).multiplyScalar(Math.sin(omegaNorme * elmt.l));

                let newT = part1T.clone().add(part2T).add(part3T);

                // U
                let part1U = omegaNormalized.clone().multiplyScalar(dotProductU);
                let part2U = currentF.u.clone().sub(part1U).multiplyScalar(Math.cos(omegaNorme * elmt.l));
                let part3U = omegaNormalized.clone().cross(currentF.u).multiplyScalar(Math.sin(omegaNorme * elmt.l));

                let newU = part1U.clone().add(part2U).add(part3U);

                // V
                let part1V = omegaNormalized.clone().multiplyScalar(dotProductV);
                let part2V = currentF.v.clone().sub(part1V).multiplyScalar(Math.cos(omegaNorme * elmt.l));
                let part3V = omegaNormalized.clone().cross(currentF.v).multiplyScalar(Math.sin(omegaNorme * elmt.l));

                let newV = part1V.clone().add(part2V).add(part3V);

                // R
                let tau = omega.dot(currentF.t);
                let tmp = omega.clone().divideScalar(omegaNorme * omegaNorme).multiplyScalar(tau);

                let part1R = currentP.clone().add(tmp.clone().multiplyScalar(elmt.l));
                let part2R = currentF.t.clone().sub(tmp).multiplyScalar(Math.sin(omegaNorme * elmt.l) / omegaNorme);
                let part3R = omegaNormalized.clone().cross(currentF.t).multiplyScalar((1 - Math.cos(omegaNorme * elmt.l)) / omegaNorme);

                R = part1R.clone().add(part2R).add(part3R);
                currentF.t = newT;
                currentF.u = newU;
                currentF.v = newV;
            }
            currentP = R;
            this.points.push(R.clone());
        }

        this.geometry.setFromPoints(this.points);
    }

    getMesh() {
        this.update();

        const hairMesh = new THREE.Line(this.geometry, this.material);

        return hairMesh;
    }
}