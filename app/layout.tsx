import { WhopApp } from "@whop/react/components";
import type { Metadata } from "next";
import "./globals.css";
import { Theme } from "frosted-ui";
import type React from "react";
import { QueryProvider } from "./query-provider";
import { Toaster } from "sonner";

export const metadata: Metadata = {
	title: "Whop App",
	description: "My Whop App",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en" suppressHydrationWarning>
			<body className="antialiased">
				<Theme>
					<QueryProvider>
						<WhopApp>{children}</WhopApp>
						<Toaster
							position="bottom-right"
							toastOptions={{
								style: {
									background: "var(--gray-2)",
									color: "var(--gray-12)",
									border: "1px solid var(--gray-6)",
								},
							}}
						/>
					</QueryProvider>
				</Theme>
			</body>
		</html>
	);
}
