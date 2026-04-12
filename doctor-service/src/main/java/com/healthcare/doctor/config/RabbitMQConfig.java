package com.healthcare.doctor.config;
import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
@Configuration
public class RabbitMQConfig {
    // Scénario 1 : patient-service → doctor-service
    public static final String PATIENT_EXCHANGE    = "patient.exchange";
    public static final String PATIENT_QUEUE       = "patient.created.queue";
    public static final String PATIENT_ROUTING_KEY = "patient.created";

    // Scénario 3 : doctor-service → dossier-medical-service
    public static final String DOCTOR_EXCHANGE          = "doctor.exchange";
    public static final String ORDONNANCE_DOCTOR_QUEUE  = "ordonnance.doctor.queue";
    public static final String ORDONNANCE_DOCTOR_KEY    = "ordonnance.doctor.created";

    @Bean public TopicExchange patientExchange() { return new TopicExchange(PATIENT_EXCHANGE); }
    @Bean public Queue patientCreatedQueue() { return QueueBuilder.durable(PATIENT_QUEUE).build(); }
    @Bean public Binding patientCreatedBinding(Queue patientCreatedQueue, TopicExchange patientExchange) {
        return BindingBuilder.bind(patientCreatedQueue).to(patientExchange).with(PATIENT_ROUTING_KEY);
    }

    @Bean public TopicExchange doctorExchange() { return new TopicExchange(DOCTOR_EXCHANGE); }
    @Bean public Queue ordonnanceDoctorQueue() { return QueueBuilder.durable(ORDONNANCE_DOCTOR_QUEUE).build(); }
    @Bean public Binding ordonnanceDoctorBinding(Queue ordonnanceDoctorQueue, TopicExchange doctorExchange) {
        return BindingBuilder.bind(ordonnanceDoctorQueue).to(doctorExchange).with(ORDONNANCE_DOCTOR_KEY);
    }

    @Bean public Jackson2JsonMessageConverter messageConverter() { return new Jackson2JsonMessageConverter(); }
    @Bean public RabbitTemplate rabbitTemplate(ConnectionFactory cf) {
        RabbitTemplate t = new RabbitTemplate(cf); t.setMessageConverter(messageConverter()); return t;
    }
}
