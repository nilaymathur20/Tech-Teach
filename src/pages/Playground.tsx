import CodePlayground from "@/components/CodePlayground";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useEffect, useMemo, useState } from "react";
import { useI18n } from "@/lib/i18n";

const Playground = () => {
  // JavaScript Example
  const jsExample = `// JavaScript Playground
function greet(name) {
  return \`Hello, \${name}!\`;
}

console.log(greet('World'));

// Try creating your own functions!
const numbers = [1, 2, 3, 4, 5];
const doubled = numbers.map(n => n * 2);
console.log('Doubled numbers:', doubled);
`;

  // Python Example
  const pythonExample = `# Python Playground
def greet(name):
    return f"Hello, {name}!"

print(greet("World"))

# Try some Python features
numbers = [1, 2, 3, 4, 5]
squared = [x**2 for x in numbers]
print("Squared numbers:", squared)

# List comprehension
even_numbers = [x for x in range(10) if x % 2 == 0]
print("Even numbers:", even_numbers)
`;

  // C Example
  const cExample = `// C Programming
#include <stdio.h>

int main() {
    printf("Hello, World!\\n");
    
    // Simple calculation
    int a = 10, b = 20;
    int sum = a + b;
    printf("Sum of %d and %d is %d\\n", a, b, sum);
    
    // Loop example
    for(int i = 1; i <= 5; i++) {
        printf("Count: %d\\n", i);
    }
    
    return 0;
}`;

  // C++ Example
  const cppExample = `// C++ Programming
#include <iostream>
#include <vector>
using namespace std;

int main() {
    cout << "Hello, World!" << endl;
    
    // Vector example
    vector<int> numbers = {1, 2, 3, 4, 5};
    cout << "Numbers: ";
    for(int num : numbers) {
        cout << num << " ";
    }
    cout << endl;
    
    // Class example
    class Calculator {
    public:
        int add(int a, int b) {
            return a + b;
        }
    };
    
    Calculator calc;
    cout << "2 + 3 = " << calc.add(2, 3) << endl;
    
    return 0;
}`;

  // Java Example
  const javaExample = `// Java Programming
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
        
        // Array example
        int[] numbers = {1, 2, 3, 4, 5};
        System.out.print("Numbers: ");
        for(int num : numbers) {
            System.out.print(num + " ");
        }
        System.out.println();
        
        // Method example
        int result = add(10, 20);
        System.out.println("10 + 20 = " + result);
    }
    
    public static int add(int a, int b) {
        return a + b;
    }
}`;

  // HTML Example
  const htmlExample = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CodeByte Playground</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        .highlight { background-color: #f0f0f0; padding: 10px; border-radius: 5px; }
    </style>
</head>
<body>
    <h1>Welcome to CodeByte!</h1>
    <p>This is an HTML playground.</p>
    <div class="highlight">
        <p>Try editing this HTML code!</p>
    </div>
    <script>
        console.log("HTML with JavaScript!");
    </script>
</body>
</html>`;

  // Removed CSS example

  // TypeScript Example
  const typescriptExample = `// TypeScript Playground
interface User {
    id: number;
    name: string;
    email: string;
}

class UserService {
    private users: User[] = [];
    
    addUser(user: User): void {
        this.users.push(user);
    }
    
    getUserById(id: number): User | undefined {
        return this.users.find(user => user.id === id);
    }
    
    getAllUsers(): User[] {
        return [...this.users];
    }
}

// Usage
const userService = new UserService();
userService.addUser({ id: 1, name: "John Doe", email: "john@example.com" });
userService.addUser({ id: 2, name: "Jane Smith", email: "jane@example.com" });

console.log("All users:", userService.getAllUsers());
console.log("User with ID 1:", userService.getUserById(1));
`;

  // PHP Example
  const phpExample = `<?php
// PHP Playground
function greet($name) {
    return "Hello, " . $name . "!";
}

echo greet("World") . "\\n";

// Array example
$numbers = [1, 2, 3, 4, 5];
$squared = array_map(function($n) {
    return $n * $n;
}, $numbers);

echo "Squared numbers: " . implode(", ", $squared) . "\\n";

// Class example
class Calculator {
    public function add($a, $b) {
        return $a + $b;
    }
    
    public function multiply($a, $b) {
        return $a * $b;
    }
}

$calc = new Calculator();
echo "2 + 3 = " . $calc->add(2, 3) . "\\n";
echo "4 * 5 = " . $calc->multiply(4, 5) . "\\n";
?>`;

  // Go Example
  const goExample = `// Go Playground
package main

import "fmt"

func greet(name string) string {
    return fmt.Sprintf("Hello, %s!", name)
}

func main() {
    fmt.Println(greet("World"))
    
    // Slice example
    numbers := []int{1, 2, 3, 4, 5}
    fmt.Print("Numbers: ")
    for _, num := range numbers {
        fmt.Printf("%d ", num)
    }
    fmt.Println()
    
    // Function example
    result := add(10, 20)
    fmt.Printf("10 + 20 = %d\\n", result)
    
    // Map example
    colors := map[string]string{
        "red":   "#FF0000",
        "green": "#00FF00",
        "blue":  "#0000FF",
    }
    
    fmt.Println("Colors:")
    for name, hex := range colors {
        fmt.Printf("  %s: %s\\n", name, hex)
    }
}

func add(a, b int) int {
    return a + b
}`;

  // Rust Example
  const rustExample = `// Rust Playground
fn greet(name: &str) -> String {
    format!("Hello, {}!", name)
}

fn main() {
    println!("{}", greet("World"));
    
    // Vector example
    let numbers = vec![1, 2, 3, 4, 5];
    print!("Numbers: ");
    for num in &numbers {
        print!("{} ", num);
    }
    println!();
    
    // Function example
    let result = add(10, 20);
    println!("10 + 20 = {}", result);
    
    // Struct example
    let person = Person {
        name: String::from("Alice"),
        age: 30,
    };
    
    println!("Person: {} is {} years old", person.name, person.age);
    
    // Iterator example
    let doubled: Vec<i32> = numbers.iter().map(|x| x * 2).collect();
    println!("Doubled: {:?}", doubled);
}

struct Person {
    name: String,
    age: u32,
}

fn add(a: i32, b: i32) -> i32 {
    a + b
}`;

  const allowedLanguages = useMemo(() => [
    "javascript",
    "python",
    "c",
    "cpp",
    "java",
    "html",
    "typescript",
    "go",
    "rust",
  ], []);

  const getInitialCodeLanguage = () => {
    if (typeof window === 'undefined') return 'javascript';
    const stored = localStorage.getItem('codeLanguage');
    if (stored && allowedLanguages.includes(stored)) return stored;
    const legacy = localStorage.getItem('language'); // may be UI language; validate
    if (legacy && allowedLanguages.includes(legacy)) return legacy;
    return 'javascript';
  };

  const [codeLanguage, setCodeLanguage] = useState<string>(getInitialCodeLanguage);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('codeLanguage', codeLanguage);
    }
  }, [codeLanguage]);
  const { t } = useI18n();
  return (
    <div className="min-h-screen bg-background">
      
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-4">{t("playground_title")}</h1>
            <p className="text-lg text-muted-foreground">{t("playground_subtitle")}</p>
          </div>

          <Tabs value={codeLanguage} onValueChange={setCodeLanguage} className="w-full">
            <TabsList className="grid w-full max-w-6xl mx-auto grid-cols-5 lg:grid-cols-9 mb-6">
              <TabsTrigger value="javascript">JavaScript</TabsTrigger>
              <TabsTrigger value="python">Python</TabsTrigger>
              <TabsTrigger value="c">C</TabsTrigger>
              <TabsTrigger value="cpp">C++</TabsTrigger>
              <TabsTrigger value="java">Java</TabsTrigger>
              <TabsTrigger value="html">HTML</TabsTrigger>
              <TabsTrigger value="typescript">TypeScript</TabsTrigger>
              <TabsTrigger value="go">Go</TabsTrigger>
              <TabsTrigger value="rust">Rust</TabsTrigger>
            </TabsList>

            <TabsContent value="javascript">
              <CodePlayground language="javascript" />
            </TabsContent>

            <TabsContent value="python">
              <CodePlayground language="python" />
            </TabsContent>

            <TabsContent value="c">
              <CodePlayground language="c" />
            </TabsContent>

            <TabsContent value="cpp">
              <CodePlayground language="cpp" />
            </TabsContent>

            <TabsContent value="java">
              <CodePlayground language="java" />
            </TabsContent>

            <TabsContent value="html">
              <CodePlayground language="html" />
            </TabsContent>


            <TabsContent value="typescript">
              <CodePlayground language="typescript" />
            </TabsContent>

            <TabsContent value="go">
              <CodePlayground language="go" />
            </TabsContent>

            <TabsContent value="rust">
              <CodePlayground language="rust" />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default Playground;
