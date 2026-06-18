using System;
using System.Reflection;
using UnityEngine;
using UnityEngine.UI;

public static class Program
{
    private static Image MakeImage(string name)
    {
        var img = new Image();
        img.gameObject = new GameObject(name);
        return img;
    }

    public static void Main()
    {
        Console.WriteLine("=== DelayAppear simulation start ===");

        var component = new DelayAppear();
        component.gameObject = new GameObject("DelayAppearHost");
        component.picture1 = MakeImage("picture1");
        component.picture2 = MakeImage("picture2");
        component.picture3 = MakeImage("picture3");
        component.picture4 = MakeImage("picture4");

        // DelayAppear.Start() is private (Unity lifecycle method), invoke via reflection.
        var start = typeof(DelayAppear).GetMethod(
            "Start", BindingFlags.Instance | BindingFlags.NonPublic | BindingFlags.Public);
        start.Invoke(component, null);

        // Pump the scheduled Invoke() calls in time order.
        Scheduler.Run();

        Console.WriteLine("=== DelayAppear simulation end ===");
        Console.WriteLine("Final visibility state:");
        Console.WriteLine($"  picture1 visible = {component.picture1.gameObject.activeSelf}");
        Console.WriteLine($"  picture2 visible = {component.picture2.gameObject.activeSelf}");
        Console.WriteLine($"  picture3 visible = {component.picture3.gameObject.activeSelf}");
        Console.WriteLine($"  picture4 visible = {component.picture4.gameObject.activeSelf}");
    }
}
