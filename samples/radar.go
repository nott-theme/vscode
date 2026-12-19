package radar

import (
	"context"
	"errors"
	"fmt"
	"time"
)

const maxDrift = 0.15

var ErrNoPrice = errors.New("radar: no price")

// Offer is one competitor price for a product.
type Offer struct {
	GTIN  string
	Price float64
	Seen  time.Time
}

type Source interface {
	Fetch(ctx context.Context, gtin string) (Offer, error)
}

// Drift returns the relative change between two prices.
func Drift(last, now float64) (float64, error) {
	if last <= 0 {
		return 0, fmt.Errorf("drift from %.2f: %w", last, ErrNoPrice)
	}
	return (now - last) / last, nil
}

func Watch[T Source](ctx context.Context, src T, gtins []string) <-chan Offer {
	out := make(chan Offer, len(gtins))
	go func() {
		defer close(out)
		for _, g := range gtins {
			if offer, err := src.Fetch(ctx, g); err == nil && !offer.Seen.IsZero() {
				out <- offer
			}
		}
	}()
	return out
}
