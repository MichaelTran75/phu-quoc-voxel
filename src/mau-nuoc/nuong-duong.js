        const gr = new THREE.BufferGeometry();
        gr.setAttribute('position', new THREE.BufferAttribute(BK.G[5], 3));
        gr.setAttribute('rgb', new THREE.BufferAttribute(BK.G[6], 4, true));
        gr.setIndex(new THREE.BufferAttribute(BK.G[7], 1));
        BK.hit = BK.G.slice(8);                                        // vùng rê, buildArt nhận
        BK.G = null;
