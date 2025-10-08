using UnityEngine;

public class SimpleAnimInput : MonoBehaviour
{
    private Animator anim;

    void Awake()
    {
        anim = GetComponent<Animator>();

        // check if Animator is missing
        if (anim == null)
        {
            Debug.LogError("No Animator found on " + gameObject.name);
        }
    }

    void Update()
    {
        if (anim == null) return; // avoid null errors

        // run while W is held
        bool isRunning = Input.GetKey(KeyCode.W);
        anim.SetBool("running", isRunning);

        // debug log to confirm state
        Debug.Log("Running = " + isRunning);

        // jump when space is pressed
        if (Input.GetKeyDown(KeyCode.Space))
        {
            anim.SetTrigger("jump");
            Debug.Log("Jump Triggered!");
        }
    }
}
