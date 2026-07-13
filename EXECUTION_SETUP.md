# 🚀 TechTeach Multi-Language Execution Setup

This guide will help you set up the complete TechTeach platform with real code execution for **10 programming languages**.

## 🎯 What You'll Get

- **Real Code Execution**: Python, C, C++, Java, Go, Rust, PHP, TypeScript
- **Browser Execution**: JavaScript, HTML (with fallback)
- **Secure Sandboxing**: Docker-based isolation
- **Professional IDE**: Monaco Editor with syntax highlighting
- **10 Languages**: Complete programming language support

## 📋 Prerequisites

- **Docker** (with Docker Compose)
- **Node.js 18+**
- **4GB+ RAM**
- **10GB+ free disk space**

## 🚀 Quick Setup (5 minutes)

### 1. Start the Backend
```bash
cd backend
chmod +x scripts/setup.sh
./scripts/setup.sh
npm run dev
```

### 2. Start the Frontend
```bash
# In a new terminal
npm run dev
```

### 3. Test the Setup
- Frontend: http://localhost:8081/playground
- Backend: http://localhost:3001/health

## 🔧 Detailed Setup

### Backend Setup

1. **Navigate to backend directory:**
```bash
cd backend
```

2. **Run setup script:**
```bash
chmod +x scripts/setup.sh
./scripts/setup.sh
```

3. **Start the backend:**
```bash
# Development mode
npm run dev

# OR Production mode with Docker
docker-compose up -d
```

### Frontend Setup

1. **Install dependencies (if not done):**
```bash
npm install
```

2. **Start the frontend:**
```bash
npm run dev
```

## 🧪 Testing All Languages

### JavaScript ✅
```javascript
console.log("Hello from JavaScript!");
const numbers = [1, 2, 3, 4, 5];
console.log("Sum:", numbers.reduce((a, b) => a + b, 0));
```

### Python ✅
```python
print("Hello from Python!")
numbers = [1, 2, 3, 4, 5]
print("Sum:", sum(numbers))
```

### C ✅
```c
#include <stdio.h>
int main() {
    printf("Hello from C!\\n");
    int sum = 0;
    for(int i = 1; i <= 5; i++) {
        sum += i;
    }
    printf("Sum: %d\\n", sum);
    return 0;
}
```

### C++ ✅
```cpp
#include <iostream>
#include <vector>
using namespace std;

int main() {
    cout << "Hello from C++!" << endl;
    vector<int> numbers = {1, 2, 3, 4, 5};
    int sum = 0;
    for(int num : numbers) {
        sum += num;
    }
    cout << "Sum: " << sum << endl;
    return 0;
}
```

### Java ✅
```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello from Java!");
        int[] numbers = {1, 2, 3, 4, 5};
        int sum = 0;
        for(int num : numbers) {
            sum += num;
        }
        System.out.println("Sum: " + sum);
    }
}
```

### Go ✅
```go
package main
import "fmt"

func main() {
    fmt.Println("Hello from Go!")
    numbers := []int{1, 2, 3, 4, 5}
    sum := 0
    for _, num := range numbers {
        sum += num
    }
    fmt.Printf("Sum: %d\\n", sum)
}
```

### Rust ✅
```rust
fn main() {
    println!("Hello from Rust!");
    let numbers = vec![1, 2, 3, 4, 5];
    let sum: i32 = numbers.iter().sum();
    println!("Sum: {}", sum);
}
```

### TypeScript ✅
```typescript
interface User {
    name: string;
    age: number;
}

const user: User = { name: "Alice", age: 30 };
console.log(`Hello from TypeScript! User: ${user.name}, Age: ${user.age}`);
```

### PHP ✅
```php
<?php
echo "Hello from PHP!\\n";
$numbers = [1, 2, 3, 4, 5];
$sum = array_sum($numbers);
echo "Sum: $sum\\n";
?>
```

## 🔒 Security Features

- **Docker Isolation**: Each execution runs in a separate container
- **Resource Limits**: 128-256MB memory, 50% CPU per execution
- **Time Limits**: 10-30 second execution timeouts
- **Network Isolation**: No network access for executed code
- **Code Validation**: Dangerous patterns are blocked
- **Automatic Cleanup**: Containers are removed after execution

## 📊 Performance

- **Concurrent Executions**: Up to 10 simultaneous
- **Execution Time**: 1-5 seconds average
- **Memory Usage**: 128-256MB per execution
- **Startup Time**: 2-3 seconds for first execution

## 🐛 Troubleshooting

### Backend Issues

1. **Docker not running:**
```bash
sudo systemctl start docker
```

2. **Permission denied:**
```bash
sudo usermod -aG docker $USER
# Log out and back in
```

3. **Port conflicts:**
```bash
# Change port in backend/.env
PORT=3002
```

### Frontend Issues

1. **Backend connection failed:**
   - Check if backend is running: `curl http://localhost:3001/health`
   - Verify CORS settings in backend

2. **Code execution fails:**
   - Check browser console for errors
   - Verify Docker containers are running

### Performance Issues

1. **Slow execution:**
   - Increase Docker memory limits
   - Check system resources

2. **Out of memory:**
   - Reduce concurrent executions
   - Increase system RAM

## 🚀 Production Deployment

### Using Docker Compose
```bash
cd backend
docker-compose up -d
```

### Manual Docker
```bash
# Build backend image
docker build -t techteach-backend .

# Run backend
docker run -d \
  --name techteach-backend \
  -p 3001:3001 \
  -v /var/run/docker.sock:/var/run/docker.sock \
  techteach-backend
```

## 📈 Monitoring

### Health Checks
- **Backend**: `curl http://localhost:3001/health`
- **Frontend**: `curl http://localhost:8081`

### Logs
- **Backend logs**: `backend/logs/`
- **Docker logs**: `docker logs techteach-backend`

### Metrics
- **Execution time**: Available in API responses
- **Success rate**: Monitor error logs
- **Resource usage**: Docker stats

## 🎓 Educational Features

- **Syntax Highlighting**: Monaco Editor with language-specific themes
- **Error Handling**: Clear error messages and debugging info
- **Code Examples**: Pre-written examples for each language
- **Real Execution**: Actual compilation and execution
- **Security Learning**: Safe environment for experimentation

## 🔄 Updates

To update the system:
```bash
# Update backend
cd backend
git pull
npm install
docker-compose down && docker-compose up -d

# Update frontend
git pull
npm install
npm run dev
```

## 📞 Support

If you encounter issues:
1. Check the logs in `backend/logs/`
2. Verify Docker is running: `docker ps`
3. Test backend health: `curl http://localhost:3001/health`
4. Check browser console for frontend errors

## 🎉 Success!

Once everything is running, you'll have:
- ✅ **10 programming languages** with real execution
- ✅ **Secure sandboxed environment**
- ✅ **Professional IDE experience**
- ✅ **Educational platform** ready for students

**Your TechTeach platform is now ready for real code execution!** 🚀
