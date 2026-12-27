using OpenSend.Tests;

ClientTests.Register();
ConnectionsTests.Register();
WebhookTests.Register();
RetriesTests.Register();
PagingTests.Register();
PackageTests.Register(args.Length > 0 ? args[0] : ".");

return await Suite.Report();
