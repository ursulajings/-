using System;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;

// A tiny deterministic stand-in for Unity's Invoke scheduler.
public static class Scheduler
{
    private class ScheduledCall
    {
        public object Target;
        public string Method;
        public float Time;
    }

    private static readonly List<ScheduledCall> Calls = new List<ScheduledCall>();
    public static float CurrentTime = 0f;

    public static void Schedule(object target, string method, float time)
    {
        Calls.Add(new ScheduledCall { Target = target, Method = method, Time = time });
    }

    public static void Run()
    {
        foreach (var call in Calls.OrderBy(c => c.Time))
        {
            CurrentTime = call.Time;
            var mi = call.Target.GetType().GetMethod(
                call.Method,
                BindingFlags.Instance | BindingFlags.Public | BindingFlags.NonPublic);
            if (mi == null)
            {
                Console.WriteLine($"[t={CurrentTime,4:0.0}s] (could not resolve method '{call.Method}')");
                continue;
            }
            mi.Invoke(call.Target, null);
        }
    }
}
