package com.healthcare.dossier.config;
import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
@Configuration
public class RabbitMQConfig {
    // Scénario 2 : dossier interne — ordonnance → notification
    public static final String DOSSIER_EXCHANGE       = "dossier.exchange";
    public static final String ORDONNANCE_ROUTING_KEY = "ordonnance.created";
    public static final String ORDONNANCE_QUEUE       = "ordonnance.notification.queue";

    // Scénario 3 : doctor-service → dossier-medical-service
    public static final String DOCTOR_EXCHANGE         = "doctor.exchange";
    public static final String ORDONNANCE_DOCTOR_KEY   = "ordonnance.doctor.created";
    public static final String ORDONNANCE_DOCTOR_QUEUE = "ordonnance.doctor.queue";

    @Bean public TopicExchange dossierExchange() { return new TopicExchange(DOSSIER_EXCHANGE); }
    @Bean public Queue ordonnanceQueue() { return new Queue(ORDONNANCE_QUEUE, true); }
    @Bean public Binding ordonnanceBinding(Queue ordonnanceQueue, TopicExchange dossierExchange) {
        return BindingBuilder.bind(ordonnanceQueue).to(dossierExchange).with(ORDONNANCE_ROUTING_KEY);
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
