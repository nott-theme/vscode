use std::fmt;

/// A GTIN whose check digit has been verified.
#[derive(Debug, Clone, PartialEq, Eq, Hash)]
pub struct Gtin(String);

#[derive(Debug)]
pub enum GtinError {
    Length(usize),
    Digit(char),
    Checksum { expected: u32, found: u32 },
}

const LENGTHS: [usize; 4] = [8, 12, 13, 14];

impl Gtin {
    pub fn parse(raw: &str) -> Result<Self, GtinError> {
        let s = raw.trim();
        if !LENGTHS.contains(&s.len()) {
            return Err(GtinError::Length(s.len()));
        }
        let digits: Vec<u32> = s
            .chars()
            .map(|c| c.to_digit(10).ok_or(GtinError::Digit(c)))
            .collect::<Result<_, _>>()?;
        let (body, check) = digits.split_at(digits.len() - 1);
        let sum: u32 = body.iter().rev().enumerate().map(|(i, d)| if i % 2 == 0 { d * 3 } else { *d }).sum();
        let expected = (10 - sum % 10) % 10;
        match check[0] {
            found if found == expected => Ok(Self(s.to_owned())),
            found => Err(GtinError::Checksum { expected, found }),
        }
    }
}

impl<'a> fmt::Display for Gtin {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "GTIN {}", self.0)
    }
}

fn main() {
    println!("{:?}", Gtin::parse("4006381333931"));
}
