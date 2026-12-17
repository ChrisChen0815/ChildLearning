/**
 * THREE.RoomEnvironment (Calibrated for Three.js r128 PBR & Metallic Reflections)
 * Provides crisp softbox specular highlights on metals & clearcoats without washing out diffuse colors.
 */
(function () {
  class RoomEnvironment extends THREE.Scene {
    constructor() {
      super();
      this.name = 'RoomEnvironment';

      const geometry = new THREE.BoxGeometry();
      geometry.deleteAttribute('uv');

      const roomMaterial = new THREE.MeshStandardMaterial({ side: THREE.BackSide, color: 0x3a4654, roughness: 0.9 });
      const boxMaterial = new THREE.MeshStandardMaterial({ color: 0x576574, roughness: 0.6 });

      const mainLight = new THREE.PointLight(0xfff8ea, 0.85, 35, 1.5);
      mainLight.position.set(0.418, 16.199, 0.300);
      this.add(mainLight);

      const room = new THREE.Mesh(geometry, roomMaterial);
      room.position.set(-0.757, 13.219, 0.717);
      room.scale.set(31.713, 28.305, 28.591);
      this.add(room);

      const createAreaLightMaterial = (color, intensity) => {
        const mat = new THREE.MeshBasicMaterial({ color: color });
        mat.color.multiplyScalar(intensity);
        return mat;
      };

      // Top warm softbox
      const light1 = new THREE.Mesh(geometry, createAreaLightMaterial(0xfff6e5, 1.35));
      light1.position.set(-10.906, 20.120, 1.826);
      light1.scale.set(0.1, 3.2, 3.6);
      this.add(light1);

      // Left key softbox
      const light2 = new THREE.Mesh(geometry, createAreaLightMaterial(0xffffff, 1.55));
      light2.position.set(-15.5, 14.304, -6.207);
      light2.scale.set(0.1, 3.5, 3.8);
      this.add(light2);

      // Right sky-blue fill softbox
      const light3 = new THREE.Mesh(geometry, createAreaLightMaterial(0x9be2ff, 1.15));
      light3.position.set(14.904, 12.198, -1.832);
      light3.scale.set(0.15, 4.5, 6.5);
      this.add(light3);

      // Front beauty softbox (creates crisp eye & collar highlights)
      const light4 = new THREE.Mesh(geometry, createAreaLightMaterial(0xfffaf0, 1.45));
      light4.position.set(-0.462, 9.5, 14.520);
      light4.scale.set(5.2, 5.8, 0.1);
      this.add(light4);

      // Back rim softbox
      const light5 = new THREE.Mesh(geometry, createAreaLightMaterial(0xddeeff, 1.1));
      light5.position.set(3.235, 11.486, -12.541);
      light5.scale.set(3.2, 2.5, 0.1);
      this.add(light5);

      const box1 = new THREE.Mesh(geometry, boxMaterial);
      box1.position.set(-10.906, 2.009, 1.846);
      box1.rotation.set(0, -0.195, 0);
      box1.scale.set(2.328, 7.905, 4.651);
      this.add(box1);
    }
  }

  THREE.RoomEnvironment = RoomEnvironment;
})();
