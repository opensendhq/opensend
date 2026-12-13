using OpenSend.Tests;

ClientTests.Register();
WebhookTests.Register();
PackageTests.Register(args.Length > 0 ? args[0] : ".");

return await Suite.Report();
