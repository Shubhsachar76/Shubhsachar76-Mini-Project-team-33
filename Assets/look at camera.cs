using UnityEngine;

public class LookAtMouse : MonoBehaviour
{
    public float rotationSpeed = 2f;
    private Camera cam;

    void Start()
    {
        cam = Camera.main;
    }

    void Update()
    {
        Vector3 mousePos = Input.mousePosition;
        mousePos.z = Mathf.Abs(cam.transform.position.z); // distance from camera

        Vector3 worldPos = cam.ScreenToWorldPoint(mousePos);
        Vector3 direction = worldPos - transform.position;

        Quaternion targetRotation = Quaternion.LookRotation(direction);
        targetRotation.x = 0; // lock pitch if needed
        targetRotation.z = 0; // lock roll if needed

        transform.rotation = Quaternion.Slerp(transform.rotation, targetRotation, Time.deltaTime * rotationSpeed);
    }
}
