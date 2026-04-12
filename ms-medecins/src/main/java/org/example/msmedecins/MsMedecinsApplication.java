package org.example.msmedecins;

import java.io.IOException;
import java.net.ServerSocket;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableDiscoveryClient
@EnableAsync
@EnableScheduling
public class MsMedecinsApplication {

	public static void main(String[] args) {
		ensureAvailableServerPort();
		SpringApplication.run(MsMedecinsApplication.class, args);
	}

	private static void ensureAvailableServerPort() {
		if (isPortConfiguredExplicitly()) {
			return;
		}

		if (!isPortInUse(8081)) {
			return;
		}

		int fallbackPort = firstAvailablePort(8082, 8083, 8084);
		System.setProperty("server.port", String.valueOf(fallbackPort));
		System.out.println("Port 8081 is already in use. Switching to port " + fallbackPort + ".");
	}

	private static boolean isPortConfiguredExplicitly() {
		return System.getProperty("server.port") != null
			|| System.getenv("SERVER_PORT") != null
			|| System.getenv("PORT") != null;
	}

	private static int firstAvailablePort(int... candidates) {
		for (int port : candidates) {
			if (!isPortInUse(port)) {
				return port;
			}
		}

		try (ServerSocket socket = new ServerSocket(0)) {
			return socket.getLocalPort();
		} catch (IOException ignored) {
			return 8082;
		}
	}

	private static boolean isPortInUse(int port) {
		try (ServerSocket ignored = new ServerSocket(port)) {
			return false;
		} catch (IOException ex) {
			return true;
		}
	}

}
