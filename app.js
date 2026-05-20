window.addEventListener("DOMContentLoaded", () => {

    const scene = document.querySelector("a-scene");
    const reticle = document.querySelector("#reticle");
    const startButton = document.querySelector("#startAR");

    let xrSession = null;
    let viewerSpace = null;
    let hitTestSource = null;
    let referenceSpace = null;
    let placed = false;

    startButton.addEventListener("click", startAR);

    async function startAR() {

        if (!navigator.xr) {
            alert("WebXR not supported");
            return;
        }

        const supported = await navigator.xr.isSessionSupported("immersive-ar");

        if (!supported) {
            alert("AR not supported on this device");
            return;
        }

        xrSession = await navigator.xr.requestSession("immersive-ar", {
            requiredFeatures: ["hit-test", "local-floor"]
        });

        scene.renderer.xr.setSession(xrSession);

        referenceSpace = await xrSession.requestReferenceSpace("local");
        viewerSpace = await xrSession.requestReferenceSpace("viewer");

        hitTestSource = await xrSession.requestHitTestSource({
            space: viewerSpace
        });

        xrSession.requestAnimationFrame(onXRFrame);

        startButton.style.display = "none";
    }

    async function onXRFrame(time, frame) {

        xrSession.requestAnimationFrame(onXRFrame);

        const pose = frame.getViewerPose(referenceSpace);

        if (pose) {

            const hitTestResults = frame.getHitTestResults(hitTestSource);

            if (hitTestResults.length > 0) {

                const hit = hitTestResults[0];
                const hitPose = hit.getPose(referenceSpace);

                reticle.setAttribute("visible", true);

                reticle.object3D.position.set(
                    hitPose.transform.position.x,
                    hitPose.transform.position.y,
                    hitPose.transform.position.z
                );

                if (!placed) {

                    window.addEventListener("click", () => {

                        placeObject(
                            hitPose.transform.position.x,
                            hitPose.transform.position.y,
                            hitPose.transform.position.z
                        );

                        placed = true;

                    }, { once: true });
                }
            }
        }
    }

    function placeObject(x, y, z) {

        const obj = document.createElement("a-entity");

        obj.setAttribute("gltf-model", "#model");

        obj.setAttribute("position", `${x} ${y} ${z}`);

        obj.setAttribute("scale", "0.3 0.3 0.3");

        obj.setAttribute("rotation", "0 0 0");

        scene.appendChild(obj);
    }
});