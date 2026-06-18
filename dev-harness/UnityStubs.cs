using System;

// Minimal stand-ins for the Unity APIs used by DelayAppear.cs so the real
// script can be compiled and executed without the Unity Editor.
namespace UnityEngine
{
    public class GameObject
    {
        public string name;
        public bool activeSelf = true;

        public GameObject() { }
        public GameObject(string n) { name = n; }

        public void SetActive(bool value)
        {
            activeSelf = value;
            Console.WriteLine($"[t={Scheduler.CurrentTime,4:0.0}s] {name}.SetActive({value.ToString().ToLower()})");
        }
    }

    public class Component
    {
        public GameObject gameObject;
    }

    public class MonoBehaviour : Component
    {
        // Unity's MonoBehaviour.Invoke(methodName, delay) schedules a call.
        public void Invoke(string methodName, float time)
        {
            Scheduler.Schedule(this, methodName, time);
        }
    }
}

namespace UnityEngine.UI
{
    public class Image : UnityEngine.MonoBehaviour { }
}
