package main

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"net"
	"net/http"
	"os"
	"os/signal"
	"strconv"
	"strings"
	"syscall"
	"time"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
	"tracepoint/backend/internal/contact"
	"tracepoint/backend/internal/httpapi"
	"tracepoint/backend/internal/owner"
	"tracepoint/backend/migrations"
)

func main() {
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	if err := run(ctx); err != nil {
		slog.Error("API stopped", "error", err)
		os.Exit(1)
	}
}

func run(ctx context.Context) error {
	dsn := strings.TrimSpace(os.Getenv("DATABASE_URL"))
	if dsn == "" {
		return errors.New("DATABASE_URL is required")
	}
	token := strings.TrimSpace(os.Getenv("CONTACT_API_TOKEN"))
	if len(token) < 32 || strings.ContainsAny(token, " \t\r\n") {
		return errors.New("CONTACT_API_TOKEN must contain at least 32 characters without whitespace")
	}
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	portNumber, err := strconv.Atoi(port)
	if err != nil || portNumber < 1 || portNumber > 65535 {
		return errors.New("PORT must be an integer between 1 and 65535")
	}

	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{
		DisableAutomaticPing: true,
		// Driver errors and SQL logs can include credentials or contact fields.
		Logger: logger.Default.LogMode(logger.Silent),
	})
	if err != nil {
		return errors.New("could not configure the PostgreSQL connection")
	}
	pool, err := db.DB()
	if err != nil {
		return errors.New("could not initialize the PostgreSQL connection pool")
	}
	defer pool.Close()
	pool.SetMaxOpenConns(10)
	pool.SetMaxIdleConns(5)
	pool.SetConnMaxIdleTime(5 * time.Minute)
	pool.SetConnMaxLifetime(30 * time.Minute)

	startup, cancelStartup := context.WithTimeout(ctx, 10*time.Second)
	if err := pool.PingContext(startup); err != nil {
		cancelStartup()
		return errors.New("could not reach PostgreSQL; check DATABASE_URL and database availability")
	}
	err = migrations.Apply(startup, db)
	cancelStartup()
	if err != nil {
		return fmt.Errorf("prepare PostgreSQL schema: %w", err)
	}

	admin, err := owner.New(db, strings.TrimSpace(os.Getenv("ADMIN_USERNAME")), strings.TrimSpace(os.Getenv("ADMIN_PASSWORD_HASH")))
	if err != nil {
		return err
	}

	router := httpapi.New(pool.PingContext, contact.NewStore(db), token)
	httpapi.RegisterAdmin(router, admin, token)
	httpapi.RegisterJournal(router, admin, token)

	listener, err := net.Listen("tcp", net.JoinHostPort("", strconv.Itoa(portNumber)))
	if err != nil {
		return fmt.Errorf("listen on port %d: %w", portNumber, err)
	}
	server := &http.Server{
		Handler:           router,
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      10 * time.Second,
		IdleTimeout:       60 * time.Second,
		MaxHeaderBytes:    16 << 10,
	}

	serveErrors := make(chan error, 1)
	go func() { serveErrors <- server.Serve(listener) }()
	slog.Info("Tracepoint API listening", "port", portNumber)

	select {
	case err := <-serveErrors:
		return err
	case <-ctx.Done():
		shutdown, cancelShutdown := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancelShutdown()
		if err := server.Shutdown(shutdown); err != nil {
			_ = server.Close()
			return fmt.Errorf("shut down HTTP server: %w", err)
		}
		return nil
	}
}
