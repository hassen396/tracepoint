package main

import (
	"bytes"
	"fmt"
	"os"

	"golang.org/x/crypto/bcrypt"
	"golang.org/x/term"
	"tracepoint/backend/internal/owner"
)

func main() {
	if err := run(); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}

func run() error {
	fd := int(os.Stdin.Fd())
	if !term.IsTerminal(fd) {
		return fmt.Errorf("run this command in a terminal so password input stays hidden")
	}
	fmt.Fprint(os.Stderr, "Owner password (12–72 bytes): ")
	password, err := term.ReadPassword(fd)
	fmt.Fprintln(os.Stderr)
	if err != nil {
		return err
	}
	defer clear(password)
	if len(password) < 12 || len(password) > 72 {
		return fmt.Errorf("choose a password between 12 and 72 bytes")
	}

	fmt.Fprint(os.Stderr, "Confirm owner password: ")
	confirmation, err := term.ReadPassword(fd)
	fmt.Fprintln(os.Stderr)
	if err != nil {
		return err
	}
	defer clear(confirmation)
	if !bytes.Equal(password, confirmation) {
		return fmt.Errorf("passwords do not match")
	}
	hash, err := bcrypt.GenerateFromPassword(password, owner.PasswordCost)
	if err != nil {
		return err
	}
	fmt.Printf("ADMIN_PASSWORD_HASH='%s'\n", hash)
	return nil
}
