package com.faculty.faculty_management;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication
@EnableJpaRepositories
public class FacultyManagementApplication {
	public static void main(String[] args) {
		SpringApplication.run(FacultyManagementApplication.class, args);
	}
}