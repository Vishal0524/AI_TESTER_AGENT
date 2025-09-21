# Test Case Generator

A comprehensive AI-powered test case generation tool built with Next.js and Gemini API.

## Features

### 🎯 AI Test Case Generator
- **Text Input**: Describe your test requirements in natural language
- **File Upload**: Support for PDF, TXT, XML, DOC, DOCX, and image files
- **AI-Powered Generation**: Uses Google's Gemini API with multiple model options
- **Model Selection**: Choose from Gemini 1.5 Flash, 1.5 Pro, 2.0 Flash, and more
- **Export Functionality**: Export generated test cases to CSV format

### 📋 Test Suite Management
- **Test Case Storage**: Store and organize all generated test cases
- **Manual Editing**: Full CRUD operations for test cases
- **AI Enhancement**: Enhance existing test cases with AI-powered suggestions
- **Search & Filter**: Find test cases by module, status, or keywords
- **Status Tracking**: Track test case status (draft, ready, executed)

### ⚙️ Settings & Configuration
- **AI Config**: Customize AI prompts and model parameters
- **Connectors**: Integrate with external tools like Jira
- **Configuration Management**: Save and load settings

## Getting Started

### Prerequisites
- Node.js 18+ (for local development)
- Docker & Docker Compose (for containerized deployment)
- Google Gemini API key

### Installation Options

#### Option 1: Docker Deployment (Recommended)

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd test-case-generator
   ```

2. **Set up environment variables**
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
   ```

3. **Get your Gemini API key**
   - Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Create a new API key
   - Copy the key to your `.env.local` file

4. **Run with Docker**
   ```bash
   # Make setup script executable
   chmod +x docker-setup.sh
   
   # Run interactive setup
   ./docker-setup.sh
   
   # Or run directly with docker-compose
   docker-compose up -d
   ```

5. **Access the application**
   Navigate to [http://localhost:3000](http://localhost:3000)

#### Option 2: Local Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd test-case-generator
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
   ```

4. **Get your Gemini API key**
   - Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Create a new API key
   - Copy the key to your `.env.local` file

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Usage

### Generating Test Cases

1. **Navigate to AI Test Case Generator**
   - Click on "AI Test Case Generator" in the sidebar

2. **Provide Input**
   - Enter your test requirements in the text area
   - Optionally upload supporting documents (PDF, TXT, XML, DOC, images)

3. **Generate Test Cases**
   - Click "Generate Test Cases"
   - Wait for AI processing (usually takes 10-30 seconds)

4. **Review and Export**
   - Review generated test cases
   - Click "Export" to download as CSV

### Managing Test Cases

1. **Navigate to Test Suite**
   - Click on "Test Suite" in the sidebar

2. **View Test Cases**
   - Browse all generated test cases
   - Use search and filters to find specific cases

3. **Edit Test Cases**
   - Click "Edit" on any test case
   - Modify fields in the popup modal
   - Save changes

4. **AI Enhancement**
   - Click "AI Enhance" to improve existing test cases
   - AI will add more detailed steps and edge cases

### Configuring Settings

1. **Navigate to Settings**
   - Click on "Settings" in the sidebar

2. **AI Configuration**
   - Customize the AI prompt for test case generation
   - Adjust model parameters (temperature, max tokens)
   - Save configuration

3. **Connectors**
   - Configure Jira integration
   - Test connection to external tools

## Test Case Structure

Each generated test case includes:

- **Test Scenario**: High-level scenario description
- **Module**: Functional area/module name  
- **Test Case ID**: Unique identifier (format: TC_MODULE_XXX)
- **Test Parameter**: Specific test data/conditions
- **Precondition**: Prerequisites for test execution
- **Description**: Detailed test case description
- **Postcondition**: Expected state after test execution
- **Steps to Execute**: Detailed step-by-step instructions
- **Expected Results**: Specific expected outcomes

## Supported File Types

- **PDF**: `.pdf`
- **Text**: `.txt`
- **XML**: `.xml`
- **Word Documents**: `.doc`, `.docx`
- **Images**: `.jpg`, `.jpeg`, `.png`, `.gif`

## API Integration

### Gemini API
The application uses Google's Gemini API for AI-powered test case generation. Make sure to:
- Get a valid API key from Google AI Studio
- Set the `NEXT_PUBLIC_GEMINI_API_KEY` environment variable
- Configure the AI settings in the Settings tab

### Jira Integration
Connect to Jira for test case management:
- Configure Jira URL, username, and API token
- Set project key for test case creation
- Test connection before saving

## Model Selection Guide

### Available Models:

- **Gemini 1.5 Flash** (Recommended)
  - Fastest response times
  - Good quality for most use cases
  - Cost-effective
  - Default choice for most users

- **Gemini 1.5 Pro**
  - Higher quality output
  - Better for complex requirements
  - Slower response times
  - Higher cost per request

- **Gemini 2.0 Flash** (Experimental)
  - Latest features and capabilities
  - May have unstable behavior
  - Best for testing new features
  - Use with caution in production

- **Gemini Pro** (Legacy)
  - Original Gemini model
  - Stable and reliable
  - Good for basic use cases

- **Gemini Pro Vision**
  - Specialized for image analysis
  - Use when uploading images
  - Can process visual content

### Choosing the Right Model:

- **For quick iterations**: Use Gemini 1.5 Flash
- **For complex test cases**: Use Gemini 1.5 Pro  
- **For experimental features**: Use Gemini 2.0 Flash
- **For image-based requirements**: Use Gemini Pro Vision

## Customization

### AI Models & Prompts
Customize the AI behavior by modifying the prompt and model in Settings:
- Navigate to Settings → AI Config
- Select from available models:
  - **Gemini 1.5 Flash** (default, fast and efficient)
  - **Gemini 1.5 Pro** (more capable, slower)
  - **Gemini 2.0 Flash** (experimental, latest features)
  - **Gemini Pro** (original model)
  - **Gemini Pro Vision** (for image analysis)
- Edit the prompt text
- Adjust model parameters (temperature, max tokens)
- Save configuration

### Styling
The application uses Tailwind CSS for styling:
- Modify `tailwind.config.js` for theme customization
- Update `app/globals.css` for global styles
- Component-specific styles are in individual component files

## Docker Deployment

### Available Docker Configurations

#### Production Deployment
```bash
# Build and run production container
docker-compose up -d

# View logs
docker-compose logs -f

# Stop containers
docker-compose down
```

#### Development Deployment
```bash
# Build and run development container with hot reload
docker-compose -f docker-compose.dev.yml up -d

# View logs
docker-compose -f docker-compose.dev.yml logs -f

# Stop containers
docker-compose -f docker-compose.dev.yml down
```

#### Production with Nginx
```bash
# Build and run with Nginx reverse proxy
docker-compose -f docker-compose.prod.yml up -d

# Access via Nginx (port 80) or direct (port 3000)
```

### Docker Commands

#### Building Images
```bash
# Production image
docker build -t test-case-generator .

# Development image
docker build -f Dockerfile.dev -t test-case-generator:dev .
```

#### Container Management
```bash
# View running containers
docker ps

# View all containers
docker ps -a

# View container logs
docker logs <container_id>

# Access container shell
docker exec -it <container_id> sh

# Remove containers and images
docker-compose down --rmi all --volumes --remove-orphans
```

#### Health Checks
The application includes health check endpoints:
- **Application**: `http://localhost:3000/api/health`
- **Nginx**: `http://localhost/health`

### Environment Variables

Create a `.env.local` file with the following variables:
```env
# Required
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here

# Optional
JIRA_URL=https://your-domain.atlassian.net
JIRA_USERNAME=your-email@company.com
JIRA_API_TOKEN=your_jira_api_token
JIRA_PROJECT_KEY=PROJ
```

### Docker Volumes

The application uses the following volumes:
- **app_data**: Persistent storage for application data
- **node_modules**: Cached dependencies (development only)
- **.next**: Next.js build cache (development only)

## Troubleshooting

### Common Issues

1. **API Key Error**
   - Ensure `NEXT_PUBLIC_GEMINI_API_KEY` is set correctly
   - Verify the API key is valid and has proper permissions

2. **File Upload Issues**
   - Check file size limits
   - Ensure file types are supported
   - Verify file is not corrupted

3. **Generation Failures**
   - Check internet connection
   - Verify API quota limits
   - Review error messages in browser console

4. **Docker Issues**
   - Ensure Docker is running: `docker --version`
   - Check container status: `docker ps`
   - View container logs: `docker logs <container_id>`
   - Restart containers: `docker-compose restart`

5. **Port Conflicts**
   - Change port in docker-compose.yml if 3000 is occupied
   - Use `docker-compose down` before starting new containers

### Debug Mode
Enable debug logging by setting:
```env
NODE_ENV=development
```

### Docker Debugging
```bash
# Check container health
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

# View detailed logs
docker-compose logs --tail=100 -f

# Access container for debugging
docker exec -it <container_name> sh

# Check environment variables
docker exec -it <container_name> env
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions:
- Create an issue in the repository
- Check the troubleshooting section
- Review the documentation

---

Built with ❤️ using Next.js, React, and Google Gemini AI
