--
-- PostgreSQL database dump
--

\restrict c8YVYrMcsARZL4oClkDdOmEDGYupJKRDrFJgxHBsQ1doQFDzZyaztYwPJWdRdj6

-- Dumped from database version 18.7
-- Dumped by pg_dump version 18.7

-- Started on 2026-12-20 16:20:32

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- TOC entry 2 (class 3079 OID 16703)
-- Name: btree_gist; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS btree_gist WITH SCHEMA public;


--
-- TOC entry 5353 (class 0 OID 0)
-- Dependencies: 2
-- Name: EXTENSION btree_gist; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION btree_gist IS 'support for indexing common datatypes in GiST';


SET default_table_access_method = heap;

--
-- TOC entry 231 (class 1259 OID 16681)
-- Name: ai_generations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ai_generations (
    generation_id uuid DEFAULT gen_random_uuid() NOT NULL,
    business_id uuid NOT NULL,
    prompt text NOT NULL,
    generated_image_url text,
    provider character varying(100),
    status character varying(20) DEFAULT 'pending'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT valid_generated_image CHECK ((((status)::text <> 'completed'::text) OR (generated_image_url IS NOT NULL))),
    CONSTRAINT valid_generation_status CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'completed'::character varying, 'failed'::character varying])::text[])))
);


--
-- TOC entry 225 (class 1259 OID 16506)
-- Name: bookings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.bookings (
    booking_id uuid DEFAULT gen_random_uuid() NOT NULL,
    business_id uuid NOT NULL,
    package_id uuid,
    customer_name character varying(150) NOT NULL,
    customer_phone character varying(30) NOT NULL,
    event_type character varying(100) NOT NULL,
    start_time timestamp with time zone NOT NULL,
    end_time timestamp with time zone NOT NULL,
    event_address character varying(255) NOT NULL,
    agreed_price numeric(12,2) NOT NULL,
    currency character varying(3) DEFAULT 'ILS'::character varying NOT NULL,
    status character varying(20) DEFAULT 'confirmed'::character varying NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT valid_booking_price CHECK ((agreed_price >= (0)::numeric)),
    CONSTRAINT valid_booking_status CHECK (((status)::text = ANY ((ARRAY['confirmed'::character varying, 'completed'::character varying, 'cancelled'::character varying])::text[]))),
    CONSTRAINT valid_booking_time CHECK ((end_time > start_time))
);


--
-- TOC entry 222 (class 1259 OID 16441)
-- Name: business_images; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.business_images (
    image_id uuid DEFAULT gen_random_uuid() NOT NULL,
    business_id uuid NOT NULL,
    image_url text NOT NULL,
    image_type character varying(30) NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- TOC entry 221 (class 1259 OID 16414)
-- Name: businesses; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.businesses (
    business_id uuid DEFAULT gen_random_uuid() NOT NULL,
    owner_id uuid NOT NULL,
    business_name character varying(150) NOT NULL,
    description text,
    phone character varying(30),
    whatsapp_number character varying(30),
    instagram_url character varying(500),
    facebook_url character varying(500),
    address character varying(255),
    latitude numeric(9,6),
    longitude numeric(9,6),
    status character varying(20) DEFAULT 'active'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT valid_business_status CHECK (((status)::text = ANY ((ARRAY['active'::character varying, 'suspended'::character varying])::text[]))),
    CONSTRAINT valid_latitude CHECK (((latitude >= ('-90'::integer)::numeric) AND (latitude <= (90)::numeric))),
    CONSTRAINT valid_longitude CHECK (((longitude >= ('-180'::integer)::numeric) AND (longitude <= (180)::numeric)))
);


--
-- TOC entry 227 (class 1259 OID 16576)
-- Name: listing_images; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.listing_images (
    image_id uuid DEFAULT gen_random_uuid() NOT NULL,
    listing_id uuid NOT NULL,
    image_url text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- TOC entry 228 (class 1259 OID 16594)
-- Name: listing_tokens; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.listing_tokens (
    token_id uuid DEFAULT gen_random_uuid() NOT NULL,
    listing_id uuid NOT NULL,
    token_hash character varying(255) NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone,
    is_revoked boolean DEFAULT false NOT NULL,
    CONSTRAINT valid_token_expiration CHECK (((expires_at IS NULL) OR (expires_at > created_at)))
);


--
-- TOC entry 226 (class 1259 OID 16544)
-- Name: marketplace_listings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.marketplace_listings (
    listing_id uuid DEFAULT gen_random_uuid() NOT NULL,
    seller_id uuid,
    seller_name character varying(150) NOT NULL,
    contact_phone character varying(30) NOT NULL,
    title character varying(150) NOT NULL,
    description text,
    category character varying(100) NOT NULL,
    item_condition character varying(30) NOT NULL,
    price numeric(12,2) NOT NULL,
    currency character varying(3) DEFAULT 'ILS'::character varying NOT NULL,
    location character varying(255) NOT NULL,
    status character varying(20) DEFAULT 'active'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT valid_listing_condition CHECK (((item_condition)::text = ANY ((ARRAY['like_new'::character varying, 'good'::character varying, 'fair'::character varying, 'poor'::character varying])::text[]))),
    CONSTRAINT valid_listing_price CHECK ((price >= (0)::numeric)),
    CONSTRAINT valid_listing_status CHECK (((status)::text = ANY ((ARRAY['active'::character varying, 'sold'::character varying, 'removed'::character varying])::text[])))
);


--
-- TOC entry 229 (class 1259 OID 16617)
-- Name: notifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notifications (
    notification_id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    booking_id uuid,
    notification_type character varying(50) NOT NULL,
    channel character varying(20) NOT NULL,
    message text NOT NULL,
    scheduled_at timestamp with time zone NOT NULL,
    sent_at timestamp with time zone,
    is_read boolean DEFAULT false NOT NULL,
    status character varying(20) DEFAULT 'pending'::character varying NOT NULL,
    deduplication_key character varying(255) NOT NULL,
    CONSTRAINT valid_notification_channel CHECK (((channel)::text = ANY ((ARRAY['email'::character varying, 'in_app'::character varying])::text[]))),
    CONSTRAINT valid_notification_status CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'sent'::character varying, 'failed'::character varying, 'cancelled'::character varying])::text[])))
);


--
-- TOC entry 224 (class 1259 OID 16480)
-- Name: packages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.packages (
    package_id uuid DEFAULT gen_random_uuid() NOT NULL,
    business_id uuid NOT NULL,
    package_name character varying(150) NOT NULL,
    description text,
    price numeric(12,2) NOT NULL,
    currency character varying(3) DEFAULT 'ILS'::character varying NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT valid_package_price CHECK ((price >= (0)::numeric))
);


--
-- TOC entry 230 (class 1259 OID 16650)
-- Name: reports; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.reports (
    report_id uuid DEFAULT gen_random_uuid() NOT NULL,
    reporter_id uuid,
    listing_id uuid,
    business_id uuid,
    reporter_email character varying(255),
    reason character varying(150) NOT NULL,
    description text,
    status character varying(20) DEFAULT 'pending'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    resolved_at timestamp with time zone,
    CONSTRAINT valid_report_status CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'under_review'::character varying, 'resolved'::character varying, 'rejected'::character varying])::text[]))),
    CONSTRAINT valid_report_target CHECK ((((listing_id IS NOT NULL) AND (business_id IS NULL)) OR ((listing_id IS NULL) AND (business_id IS NOT NULL))))
);


--
-- TOC entry 223 (class 1259 OID 16460)
-- Name: service_areas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.service_areas (
    area_id uuid DEFAULT gen_random_uuid() NOT NULL,
    business_id uuid NOT NULL,
    area_name character varying(150) NOT NULL,
    latitude numeric(9,6) NOT NULL,
    longitude numeric(9,6) NOT NULL,
    radius_km numeric(8,2) NOT NULL,
    CONSTRAINT valid_area_latitude CHECK (((latitude >= ('-90'::integer)::numeric) AND (latitude <= (90)::numeric))),
    CONSTRAINT valid_area_longitude CHECK (((longitude >= ('-180'::integer)::numeric) AND (longitude <= (180)::numeric))),
    CONSTRAINT valid_radius CHECK ((radius_km > (0)::numeric))
);


--
-- TOC entry 220 (class 1259 OID 16390)
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    user_id uuid DEFAULT gen_random_uuid() NOT NULL,
    full_name character varying(150) NOT NULL,
    email character varying(255) NOT NULL,
    password_hash character varying(255) NOT NULL,
    phone character varying(30),
    role character varying(30) DEFAULT 'business_owner'::character varying NOT NULL,
    status character varying(20) DEFAULT 'active'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT valid_user_role CHECK (((role)::text = ANY ((ARRAY['business_owner'::character varying, 'admin'::character varying])::text[]))),
    CONSTRAINT valid_user_status CHECK (((status)::text = ANY ((ARRAY['active'::character varying, 'suspended'::character varying])::text[])))
);


--
-- TOC entry 5185 (class 2606 OID 16697)
-- Name: ai_generations ai_generations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ai_generations
    ADD CONSTRAINT ai_generations_pkey PRIMARY KEY (generation_id);


--
-- TOC entry 5165 (class 2606 OID 16533)
-- Name: bookings bookings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bookings
    ADD CONSTRAINT bookings_pkey PRIMARY KEY (booking_id);


--
-- TOC entry 5159 (class 2606 OID 16454)
-- Name: business_images business_images_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.business_images
    ADD CONSTRAINT business_images_pkey PRIMARY KEY (image_id);


--
-- TOC entry 5155 (class 2606 OID 16435)
-- Name: businesses businesses_owner_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.businesses
    ADD CONSTRAINT businesses_owner_id_key UNIQUE (owner_id);


--
-- TOC entry 5157 (class 2606 OID 16433)
-- Name: businesses businesses_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.businesses
    ADD CONSTRAINT businesses_pkey PRIMARY KEY (business_id);


--
-- TOC entry 5171 (class 2606 OID 16588)
-- Name: listing_images listing_images_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.listing_images
    ADD CONSTRAINT listing_images_pkey PRIMARY KEY (image_id);


--
-- TOC entry 5173 (class 2606 OID 16609)
-- Name: listing_tokens listing_tokens_listing_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.listing_tokens
    ADD CONSTRAINT listing_tokens_listing_id_key UNIQUE (listing_id);


--
-- TOC entry 5175 (class 2606 OID 16607)
-- Name: listing_tokens listing_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.listing_tokens
    ADD CONSTRAINT listing_tokens_pkey PRIMARY KEY (token_id);


--
-- TOC entry 5177 (class 2606 OID 16611)
-- Name: listing_tokens listing_tokens_token_hash_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.listing_tokens
    ADD CONSTRAINT listing_tokens_token_hash_key UNIQUE (token_hash);


--
-- TOC entry 5169 (class 2606 OID 16570)
-- Name: marketplace_listings marketplace_listings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.marketplace_listings
    ADD CONSTRAINT marketplace_listings_pkey PRIMARY KEY (listing_id);


--
-- TOC entry 5167 (class 2606 OID 17430)
-- Name: bookings no_overlapping_bookings; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bookings
    ADD CONSTRAINT no_overlapping_bookings EXCLUDE USING gist (business_id WITH =, tstzrange(start_time, end_time, '[)'::text) WITH &&) WHERE (((status)::text = 'confirmed'::text));


--
-- TOC entry 5179 (class 2606 OID 16639)
-- Name: notifications notifications_deduplication_key_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_deduplication_key_key UNIQUE (deduplication_key);


--
-- TOC entry 5181 (class 2606 OID 16637)
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (notification_id);


--
-- TOC entry 5163 (class 2606 OID 16500)
-- Name: packages packages_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.packages
    ADD CONSTRAINT packages_pkey PRIMARY KEY (package_id);


--
-- TOC entry 5183 (class 2606 OID 16665)
-- Name: reports reports_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reports
    ADD CONSTRAINT reports_pkey PRIMARY KEY (report_id);


--
-- TOC entry 5161 (class 2606 OID 16474)
-- Name: service_areas service_areas_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.service_areas
    ADD CONSTRAINT service_areas_pkey PRIMARY KEY (area_id);


--
-- TOC entry 5151 (class 2606 OID 16413)
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- TOC entry 5153 (class 2606 OID 16411)
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (user_id);


--
-- TOC entry 5188 (class 2606 OID 16475)
-- Name: service_areas fk_area_business; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.service_areas
    ADD CONSTRAINT fk_area_business FOREIGN KEY (business_id) REFERENCES public.businesses(business_id) ON DELETE CASCADE;


--
-- TOC entry 5190 (class 2606 OID 16534)
-- Name: bookings fk_booking_business; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bookings
    ADD CONSTRAINT fk_booking_business FOREIGN KEY (business_id) REFERENCES public.businesses(business_id);


--
-- TOC entry 5191 (class 2606 OID 16539)
-- Name: bookings fk_booking_package; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bookings
    ADD CONSTRAINT fk_booking_package FOREIGN KEY (package_id) REFERENCES public.packages(package_id);


--
-- TOC entry 5186 (class 2606 OID 16436)
-- Name: businesses fk_business_owner; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.businesses
    ADD CONSTRAINT fk_business_owner FOREIGN KEY (owner_id) REFERENCES public.users(user_id);


--
-- TOC entry 5200 (class 2606 OID 16698)
-- Name: ai_generations fk_generation_business; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ai_generations
    ADD CONSTRAINT fk_generation_business FOREIGN KEY (business_id) REFERENCES public.businesses(business_id) ON DELETE CASCADE;


--
-- TOC entry 5187 (class 2606 OID 16455)
-- Name: business_images fk_image_business; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.business_images
    ADD CONSTRAINT fk_image_business FOREIGN KEY (business_id) REFERENCES public.businesses(business_id) ON DELETE CASCADE;


--
-- TOC entry 5193 (class 2606 OID 16589)
-- Name: listing_images fk_image_listing; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.listing_images
    ADD CONSTRAINT fk_image_listing FOREIGN KEY (listing_id) REFERENCES public.marketplace_listings(listing_id) ON DELETE CASCADE;


--
-- TOC entry 5192 (class 2606 OID 16571)
-- Name: marketplace_listings fk_listing_seller; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.marketplace_listings
    ADD CONSTRAINT fk_listing_seller FOREIGN KEY (seller_id) REFERENCES public.users(user_id);


--
-- TOC entry 5195 (class 2606 OID 16645)
-- Name: notifications fk_notification_booking; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT fk_notification_booking FOREIGN KEY (booking_id) REFERENCES public.bookings(booking_id);


--
-- TOC entry 5196 (class 2606 OID 16640)
-- Name: notifications fk_notification_user; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT fk_notification_user FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- TOC entry 5189 (class 2606 OID 16501)
-- Name: packages fk_package_business; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.packages
    ADD CONSTRAINT fk_package_business FOREIGN KEY (business_id) REFERENCES public.businesses(business_id);


--
-- TOC entry 5197 (class 2606 OID 16676)
-- Name: reports fk_report_business; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reports
    ADD CONSTRAINT fk_report_business FOREIGN KEY (business_id) REFERENCES public.businesses(business_id);


--
-- TOC entry 5198 (class 2606 OID 16671)
-- Name: reports fk_report_listing; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reports
    ADD CONSTRAINT fk_report_listing FOREIGN KEY (listing_id) REFERENCES public.marketplace_listings(listing_id);


--
-- TOC entry 5199 (class 2606 OID 16666)
-- Name: reports fk_report_user; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reports
    ADD CONSTRAINT fk_report_user FOREIGN KEY (reporter_id) REFERENCES public.users(user_id);


--
-- TOC entry 5194 (class 2606 OID 16612)
-- Name: listing_tokens fk_token_listing; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.listing_tokens
    ADD CONSTRAINT fk_token_listing FOREIGN KEY (listing_id) REFERENCES public.marketplace_listings(listing_id) ON DELETE CASCADE;


-- Completed on 2026-12-20 16:20:32

--
-- PostgreSQL database dump complete
--

\unrestrict c8YVYrMcsARZL4oClkDdOmEDGYupJKRDrFJgxHBsQ1doQFDzZyaztYwPJWdRdj6

