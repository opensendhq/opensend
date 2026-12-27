use std::io::{BufRead, BufReader, Read, Write};
use std::net::{TcpListener, TcpStream};
use std::sync::{Arc, Mutex};
use std::thread;

#[derive(Default)]
struct Seen {
    requests: Vec<String>,
    connections: usize,
}

pub(crate) struct KeepAliveServer {
    pub(crate) url: String,
    seen: Arc<Mutex<Seen>>,
}

impl KeepAliveServer {
    pub(crate) fn open(answered: usize, per_connection: usize) -> KeepAliveServer {
        let listener = TcpListener::bind("127.0.0.1:0").expect("a port");
        let url = format!("http://{}", listener.local_addr().expect("an address"));
        let seen = Arc::new(Mutex::new(Seen::default()));
        let shared = Arc::clone(&seen);
        thread::spawn(move || {
            for stream in listener.incoming().flatten() {
                shared.lock().expect("the lock").connections += 1;
                let seen = Arc::clone(&shared);
                thread::spawn(move || serve(&stream, &seen, answered, per_connection));
            }
        });
        KeepAliveServer { url, seen }
    }

    pub(crate) fn seen(&self) -> (usize, usize) {
        let seen = self.seen.lock().expect("the lock");
        (seen.requests.len(), seen.connections)
    }
}

fn serve(stream: &TcpStream, seen: &Mutex<Seen>, answered: usize, per_connection: usize) {
    let mut reader = BufReader::new(stream);
    for _ in 0..per_connection {
        let Some(path) = request_on(&mut reader) else {
            return;
        };
        let count = {
            let mut seen = seen.lock().expect("the lock");
            seen.requests.push(path.clone());
            seen.requests.len()
        };
        if count > answered {
            return;
        }
        let body = format!("{{\"path\":\"{path}\"}}");
        let length = body.len();
        let head = format!("HTTP/1.1 200 OK\r\nContent-Length: {length}\r\n\r\n");
        let mut writer = stream;
        if writer
            .write_all(format!("{head}{body}").as_bytes())
            .is_err()
        {
            return;
        }
    }
}

fn request_on(reader: &mut BufReader<&TcpStream>) -> Option<String> {
    let mut line = String::new();
    reader.read_line(&mut line).ok()?;
    let path = line.split(' ').nth(1)?.to_string();
    let mut length = 0;
    loop {
        let mut header = String::new();
        reader.read_line(&mut header).ok()?;
        if header.trim().is_empty() {
            break;
        }
        if let Some((name, value)) = header.split_once(':') {
            if name.eq_ignore_ascii_case("content-length") {
                length = value.trim().parse().ok()?;
            }
        }
    }
    reader.read_exact(&mut vec![0; length]).ok()?;
    Some(path)
}
